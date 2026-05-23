import { createId } from "@paralleldrive/cuid2";
import { and, desc, eq } from "drizzle-orm";
import { z } from "zod";
import {
	createTRPCRouter,
	managerProcedure,
	protectedProcedure,
} from "@/server/api/trpc";
import { booking, notification, payment, systemLog } from "@/server/db/schema";

function generatePaymentRef(): string {
	const timestamp = Date.now().toString(36).toUpperCase();
	const random = Math.random().toString(36).substring(2, 6).toUpperCase();
	return `PAY-${timestamp}-${random}`;
}

export const paymentRouter = createTRPCRouter({
	// CUSTOMER: Make a payment (dummy gateway)
	create: protectedProcedure
		.input(
			z.object({
				bookingId: z.string(),
				amount: z.string(),
				paymentType: z.enum(["advance", "full"]),
				method: z.enum(["cash", "card", "upi", "online"]),
				// Dummy payment fields
				cardHolderName: z.string().optional(),
				cardLastFour: z.string().max(4).optional(),
				upiId: z.string().optional(),
				transactionId: z.string().optional(),
				remarks: z.string().optional(),
			}),
		)
		.mutation(async ({ ctx, input }) => {
			const found = await ctx.db.query.booking.findFirst({
				where: and(
					eq(booking.id, input.bookingId),
					eq(booking.customerId, ctx.session.user.id),
				),
				with: { hall: true },
			});
			if (!found) throw new Error("Booking not found");
			if (found.status !== "approved")
				throw new Error("Booking must be approved before payment");

			const id = createId();
			const paymentRef = generatePaymentRef();

			const [newPayment] = await ctx.db
				.insert(payment)
				.values({
					id,
					bookingId: input.bookingId,
					customerId: ctx.session.user.id,
					paymentRef,
					amount: input.amount,
					paymentType: input.paymentType,
					method: input.method,
					status: "advance_paid",
					cardHolderName: input.cardHolderName,
					cardLastFour: input.cardLastFour,
					upiId: input.upiId,
					transactionId: input.transactionId ?? createId(),
					remarks: input.remarks,
					paidAt: new Date(),
				})
				.returning();

			// Update booking payment status
			const newPaymentStatus =
				input.paymentType === "full" ? "fully_paid" : "advance_paid";
			await ctx.db
				.update(booking)
				.set({ paymentStatus: newPaymentStatus, updatedAt: new Date() })
				.where(eq(booking.id, input.bookingId));

			// Notify manager
			await ctx.db.insert(notification).values({
				id: createId(),
				userId: found.hall.managerId,
				type: "payment",
				title: "Payment Received",
				message: `Payment of ₹${input.amount} received for booking ${found.bookingRef} (${input.paymentType})`,
				entityId: id,
			});

			// Notify customer
			await ctx.db.insert(notification).values({
				id: createId(),
				userId: ctx.session.user.id,
				type: "payment",
				title: "Payment Successful ✅",
				message: `Your payment of ₹${input.amount} (${paymentRef}) was successful`,
				entityId: id,
			});

			await ctx.db.insert(systemLog).values({
				id: createId(),
				actorId: ctx.session.user.id,
				action: "PAYMENT_CREATED",
				entity: "payment",
				entityId: id,
				details: `Payment ${paymentRef} of ₹${input.amount} for booking ${found.bookingRef}`,
			});

			return newPayment;
		}),

	// CUSTOMER: Get my payment history
	myPayments: protectedProcedure
		.input(
			z
				.object({
					bookingId: z.string().optional(),
				})
				.optional(),
		)
		.query(async ({ ctx, input }) => {
			return ctx.db.query.payment.findMany({
				where: and(
					eq(payment.customerId, ctx.session.user.id),
					input?.bookingId ? eq(payment.bookingId, input.bookingId) : undefined,
				),
				with: {
					booking: {
						columns: {
							id: true,
							bookingRef: true,
							eventType: true,
							eventName: true,
							startDate: true,
						},
						with: {
							hall: { columns: { id: true, name: true, location: true } },
						},
					},
				},
				orderBy: desc(payment.createdAt),
			});
		}),

	// MANAGER: Get payments for manager's halls
	managerPayments: managerProcedure
		.input(
			z
				.object({
					status: z
						.enum([
							"pending",
							"advance_paid",
							"fully_paid",
							"overdue",
							"refunded",
						])
						.optional(),
				})
				.optional(),
		)
		.query(async ({ ctx, input }) => {
			return ctx.db.query.payment.findMany({
				where: input?.status ? eq(payment.status, input.status) : undefined,
				with: {
					booking: {
						columns: {
							id: true,
							bookingRef: true,
							eventType: true,
							startDate: true,
							totalAmount: true,
						},
						with: {
							hall: {
								columns: { id: true, name: true, managerId: true },
							},
						},
					},
					customer: {
						columns: { id: true, name: true, email: true, phone: true },
					},
				},
				orderBy: desc(payment.createdAt),
			});
		}),

	// Get payment by ID
	getById: protectedProcedure
		.input(z.object({ id: z.string() }))
		.query(async ({ ctx, input }) => {
			const found = await ctx.db.query.payment.findFirst({
				where: eq(payment.id, input.id),
				with: {
					booking: {
						with: {
							hall: true,
						},
					},
					customer: {
						columns: { id: true, name: true, email: true, phone: true },
					},
				},
			});
			if (!found) throw new Error("Payment not found");
			return found;
		}),

	// MANAGER: Get financial summary
	financialSummary: managerProcedure.query(async ({ ctx }) => {
		const payments = await ctx.db.query.payment.findMany({
			with: {
				booking: {
					with: { hall: { columns: { managerId: true } } },
				},
			},
		});
		const myPayments = payments.filter(
			(p) => p.booking?.hall?.managerId === ctx.session.user.id,
		);
		const totalRevenue = myPayments
			.filter((p) => ["advance_paid", "fully_paid"].includes(p.status))
			.reduce((sum, p) => sum + Number(p.amount), 0);
		const pendingDues = myPayments
			.filter((p) => p.status === "pending")
			.reduce((sum, p) => sum + Number(p.amount), 0);
		return {
			totalRevenue,
			pendingDues,
			totalTransactions: myPayments.length,
			paidTransactions: myPayments.filter((p) =>
				["advance_paid", "fully_paid"].includes(p.status),
			).length,
		};
	}),
});
