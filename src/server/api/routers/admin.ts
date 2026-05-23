import { createId } from "@paralleldrive/cuid2";
import { and, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { adminProcedure, createTRPCRouter } from "@/server/api/trpc";
import {
	booking,
	eventHall,
	notification,
	systemLog,
	user,
} from "@/server/db/schema";

export const adminRouter = createTRPCRouter({
	// Get all users with filters
	listUsers: adminProcedure
		.input(
			z
				.object({
					role: z
						.enum(["customer", "hall_manager", "staff", "admin"])
						.optional(),
					isActive: z.boolean().optional(),
				})
				.optional(),
		)
		.query(async ({ ctx, input }) => {
			return ctx.db.query.user.findMany({
				where: and(
					input?.role ? eq(user.role, input.role) : undefined,
					input?.isActive !== undefined
						? eq(user.isActive, input.isActive)
						: undefined,
				),
				columns: {
					id: true,
					name: true,
					email: true,
					phone: true,
					role: true,
					isActive: true,
					createdAt: true,
					businessName: true,
					deletedAt: true,
				},
				orderBy: desc(user.createdAt),
			});
		}),

	// Update user role
	updateUserRole: adminProcedure
		.input(
			z.object({
				userId: z.string(),
				role: z.enum(["customer", "hall_manager", "staff", "admin"]),
			}),
		)
		.mutation(async ({ ctx, input }) => {
			const [updated] = await ctx.db
				.update(user)
				.set({ role: input.role, updatedAt: new Date() })
				.where(eq(user.id, input.userId))
				.returning({ id: user.id, name: user.name, role: user.role });

			await ctx.db.insert(systemLog).values({
				id: createId(),
				actorId: ctx.session.user.id,
				action: "USER_ROLE_UPDATED",
				entity: "user",
				entityId: input.userId,
				details: `Role changed to ${input.role}`,
			});

			return updated;
		}),

	// Toggle user active status (suspend/activate)
	toggleUserStatus: adminProcedure
		.input(z.object({ userId: z.string(), isActive: z.boolean() }))
		.mutation(async ({ ctx, input }) => {
			const [updated] = await ctx.db
				.update(user)
				.set({ isActive: input.isActive, updatedAt: new Date() })
				.where(eq(user.id, input.userId))
				.returning({ id: user.id, name: user.name, isActive: user.isActive });

			await ctx.db.insert(systemLog).values({
				id: createId(),
				actorId: ctx.session.user.id,
				action: input.isActive ? "USER_ACTIVATED" : "USER_SUSPENDED",
				entity: "user",
				entityId: input.userId,
				details: `User ${input.isActive ? "activated" : "suspended"}`,
			});

			// Notify user
			await ctx.db.insert(notification).values({
				id: createId(),
				userId: input.userId,
				type: "system",
				title: input.isActive ? "Account Activated" : "Account Suspended",
				message: input.isActive
					? "Your account has been activated by the admin."
					: "Your account has been suspended. Contact support.",
				entityId: input.userId,
			});

			return updated;
		}),

	// Soft delete user
	deleteUser: adminProcedure
		.input(z.object({ userId: z.string() }))
		.mutation(async ({ ctx, input }) => {
			await ctx.db
				.update(user)
				.set({ deletedAt: new Date(), isActive: false, updatedAt: new Date() })
				.where(eq(user.id, input.userId));

			await ctx.db.insert(systemLog).values({
				id: createId(),
				actorId: ctx.session.user.id,
				action: "USER_DELETED",
				entity: "user",
				entityId: input.userId,
			});

			return { success: true };
		}),

	// System overview stats
	systemStats: adminProcedure.query(async ({ ctx }) => {
		const [allUsers, allBookings, allPayments, allHalls] = await Promise.all([
			ctx.db.query.user.findMany({
				columns: { id: true, role: true, isActive: true },
			}),
			ctx.db.query.booking.findMany({ columns: { id: true, status: true } }),
			ctx.db.query.payment.findMany({
				columns: { id: true, amount: true, status: true },
			}),
			ctx.db.query.eventHall.findMany({
				columns: { id: true, isAvailable: true },
			}),
		]);

		const totalRevenue = allPayments
			.filter((p) => ["advance_paid", "fully_paid"].includes(p.status))
			.reduce((sum, p) => sum + Number(p.amount), 0);

		return {
			users: {
				total: allUsers.length,
				customers: allUsers.filter((u) => u.role === "customer").length,
				managers: allUsers.filter((u) => u.role === "hall_manager").length,
				staff: allUsers.filter((u) => u.role === "staff").length,
				active: allUsers.filter((u) => u.isActive).length,
			},
			bookings: {
				total: allBookings.length,
				pending: allBookings.filter((b) => b.status === "pending").length,
				approved: allBookings.filter((b) => b.status === "approved").length,
				completed: allBookings.filter((b) => b.status === "completed").length,
				cancelled: allBookings.filter((b) => b.status === "cancelled").length,
			},
			halls: {
				total: allHalls.length,
				available: allHalls.filter((h) => h.isAvailable).length,
			},
			revenue: {
				total: totalRevenue,
				transactions: allPayments.length,
			},
		};
	}),

	// System logs
	logs: adminProcedure
		.input(z.object({ limit: z.number().default(50) }).optional())
		.query(async ({ ctx, input }) => {
			return ctx.db.query.systemLog.findMany({
				with: {
					actor: { columns: { id: true, name: true, role: true } },
				},
				orderBy: desc(systemLog.createdAt),
				limit: input?.limit ?? 50,
			});
		}),

	// All bookings (admin view)
	allBookings: adminProcedure
		.input(
			z
				.object({
					status: z
						.enum(["pending", "approved", "rejected", "cancelled", "completed"])
						.optional(),
				})
				.optional(),
		)
		.query(async ({ ctx, input }) => {
			return ctx.db.query.booking.findMany({
				where: input?.status ? eq(booking.status, input.status) : undefined,
				with: {
					customer: { columns: { id: true, name: true, email: true } },
					hall: { columns: { id: true, name: true, location: true } },
				},
				orderBy: desc(booking.createdAt),
			});
		}),

	// All halls (admin view)
	allHalls: adminProcedure.query(async ({ ctx }) => {
		return ctx.db.query.eventHall.findMany({
			with: {
				manager: { columns: { id: true, name: true, email: true } },
			},
			orderBy: desc(eventHall.createdAt),
		});
	}),

	// Broadcast system notification
	broadcastNotification: adminProcedure
		.input(
			z.object({
				title: z.string().min(2),
				message: z.string().min(2),
				role: z.enum(["customer", "hall_manager", "staff", "admin"]).optional(),
			}),
		)
		.mutation(async ({ ctx, input }) => {
			const targets = await ctx.db.query.user.findMany({
				where: and(
					input.role ? eq(user.role, input.role) : undefined,
					eq(user.isActive, true),
				),
				columns: { id: true },
			});

			await ctx.db.insert(notification).values(
				targets.map((t) => ({
					id: createId(),
					userId: t.id,
					type: "system" as const,
					title: input.title,
					message: input.message,
				})),
			);

			await ctx.db.insert(systemLog).values({
				id: createId(),
				actorId: ctx.session.user.id,
				action: "BROADCAST_SENT",
				entity: "notification",
				details: `Broadcast to ${targets.length} users: ${input.title}`,
			});

			return { sent: targets.length };
		}),
});
