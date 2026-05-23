import { createId } from "@paralleldrive/cuid2";
import { and, desc, eq } from "drizzle-orm";
import { z } from "zod";
import {
	createTRPCRouter,
	managerProcedure,
	protectedProcedure,
} from "@/server/api/trpc";
import { booking, eventSchedule } from "@/server/db/schema";

export const scheduleRouter = createTRPCRouter({
	// CUSTOMER: Create event schedule for a booking
	create: protectedProcedure
		.input(
			z.object({
				bookingId: z.string(),
				eventType: z.enum([
					"wedding",
					"birthday",
					"conference",
					"meeting",
					"concert",
					"exhibition",
					"other",
				]),
				setupType: z.enum([
					"banquet",
					"theatre",
					"classroom",
					"cocktail",
					"custom",
				]),
				priority: z.enum(["low", "medium", "high", "urgent"]).default("medium"),
				scheduledStart: z.date(),
				scheduledEnd: z.date(),
				services: z.array(z.string()).optional(),
				notes: z.string().optional(),
			}),
		)
		.mutation(async ({ ctx, input }) => {
			const found = await ctx.db.query.booking.findFirst({
				where: and(
					eq(booking.id, input.bookingId),
					eq(booking.customerId, ctx.session.user.id),
				),
			});
			if (!found) throw new Error("Booking not found");

			const id = createId();
			const [schedule] = await ctx.db
				.insert(eventSchedule)
				.values({
					id,
					bookingId: input.bookingId,
					eventType: input.eventType,
					setupType: input.setupType,
					priority: input.priority,
					scheduledStart: input.scheduledStart,
					scheduledEnd: input.scheduledEnd,
					services: input.services ? JSON.stringify(input.services) : null,
					notes: input.notes,
				})
				.returning();
			return schedule;
		}),

	// MANAGER: Confirm a schedule
	confirm: managerProcedure
		.input(z.object({ id: z.string() }))
		.mutation(async ({ ctx, input }) => {
			const [updated] = await ctx.db
				.update(eventSchedule)
				.set({
					isConfirmed: true,
					managerId: ctx.session.user.id,
					updatedAt: new Date(),
				})
				.where(eq(eventSchedule.id, input.id))
				.returning();
			return updated;
		}),

	// MANAGER: Update schedule
	update: managerProcedure
		.input(
			z.object({
				id: z.string(),
				setupType: z
					.enum(["banquet", "theatre", "classroom", "cocktail", "custom"])
					.optional(),
				priority: z.enum(["low", "medium", "high", "urgent"]).optional(),
				scheduledStart: z.date().optional(),
				scheduledEnd: z.date().optional(),
				services: z.array(z.string()).optional(),
				notes: z.string().optional(),
			}),
		)
		.mutation(async ({ ctx, input }) => {
			const { id, services, ...rest } = input;
			const [updated] = await ctx.db
				.update(eventSchedule)
				.set({
					...rest,
					services: services ? JSON.stringify(services) : undefined,
					updatedAt: new Date(),
				})
				.where(eq(eventSchedule.id, id))
				.returning();
			return updated;
		}),

	// Get schedules for a booking
	byBooking: protectedProcedure
		.input(z.object({ bookingId: z.string() }))
		.query(async ({ ctx, input }) => {
			return ctx.db.query.eventSchedule.findMany({
				where: eq(eventSchedule.bookingId, input.bookingId),
				with: {
					manager: { columns: { id: true, name: true } },
				},
				orderBy: desc(eventSchedule.scheduledStart),
			});
		}),

	// MANAGER: All schedules for manager
	managerSchedules: managerProcedure.query(async ({ ctx }) => {
		return ctx.db.query.eventSchedule.findMany({
			where: eq(eventSchedule.managerId, ctx.session.user.id),
			with: {
				booking: {
					with: {
						hall: { columns: { id: true, name: true } },
						customer: { columns: { id: true, name: true, phone: true } },
					},
				},
			},
			orderBy: desc(eventSchedule.scheduledStart),
		});
	}),
});
