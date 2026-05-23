import { createId } from "@paralleldrive/cuid2";
import { and, desc, eq } from "drizzle-orm";
import { z } from "zod";
import {
	createTRPCRouter,
	managerProcedure,
	staffProcedure,
} from "@/server/api/trpc";
import { notification, staffTask } from "@/server/db/schema";

export const taskRouter = createTRPCRouter({
	// MANAGER: Assign task to staff
	create: managerProcedure
		.input(
			z.object({
				bookingId: z.string(),
				assignedTo: z.string(),
				title: z.string().min(2),
				description: z.string().optional(),
				setupType: z.enum([
					"banquet",
					"theatre",
					"classroom",
					"cocktail",
					"custom",
				]),
				priority: z.enum(["low", "medium", "high", "urgent"]).default("medium"),
				dueDate: z.date().optional(),
			}),
		)
		.mutation(async ({ ctx, input }) => {
			const id = createId();
			const [task] = await ctx.db
				.insert(staffTask)
				.values({
					id,
					bookingId: input.bookingId,
					assignedTo: input.assignedTo,
					assignedBy: ctx.session.user.id,
					title: input.title,
					description: input.description,
					setupType: input.setupType,
					priority: input.priority,
					dueDate: input.dueDate,
					status: "pending",
				})
				.returning();

			// Notify staff member
			await ctx.db.insert(notification).values({
				id: createId(),
				userId: input.assignedTo,
				type: "event",
				title: "New Task Assigned",
				message: `You have been assigned a new task: "${input.title}"`,
				entityId: id,
			});

			return task;
		}),

	// STAFF: Get my assigned tasks
	myTasks: staffProcedure
		.input(
			z
				.object({
					status: z.enum(["pending", "in_progress", "completed"]).optional(),
				})
				.optional(),
		)
		.query(async ({ ctx, input }) => {
			return ctx.db.query.staffTask.findMany({
				where: and(
					eq(staffTask.assignedTo, ctx.session.user.id),
					input?.status ? eq(staffTask.status, input.status) : undefined,
				),
				with: {
					booking: {
						with: {
							hall: { columns: { id: true, name: true, location: true } },
							customer: { columns: { id: true, name: true, phone: true } },
						},
					},
					assignedBy: { columns: { id: true, name: true } },
				},
				orderBy: desc(staffTask.createdAt),
			});
		}),

	// MANAGER: Get tasks for their bookings
	managerTasks: managerProcedure
		.input(
			z
				.object({
					status: z.enum(["pending", "in_progress", "completed"]).optional(),
					bookingId: z.string().optional(),
				})
				.optional(),
		)
		.query(async ({ ctx, input }) => {
			return ctx.db.query.staffTask.findMany({
				where: and(
					eq(staffTask.assignedBy, ctx.session.user.id),
					input?.status ? eq(staffTask.status, input.status) : undefined,
					input?.bookingId
						? eq(staffTask.bookingId, input.bookingId)
						: undefined,
				),
				with: {
					assignedTo: { columns: { id: true, name: true, email: true } },
					booking: {
						with: { hall: { columns: { id: true, name: true } } },
					},
				},
				orderBy: desc(staffTask.createdAt),
			});
		}),

	// STAFF: Update task status
	updateStatus: staffProcedure
		.input(
			z.object({
				id: z.string(),
				status: z.enum(["pending", "in_progress", "completed"]),
			}),
		)
		.mutation(async ({ ctx, input }) => {
			const found = await ctx.db.query.staffTask.findFirst({
				where: and(
					eq(staffTask.id, input.id),
					eq(staffTask.assignedTo, ctx.session.user.id),
				),
			});
			if (!found) throw new Error("Task not found or unauthorized");

			const [updated] = await ctx.db
				.update(staffTask)
				.set({
					status: input.status,
					completedAt: input.status === "completed" ? new Date() : null,
					updatedAt: new Date(),
				})
				.where(eq(staffTask.id, input.id))
				.returning();

			// Notify manager
			await ctx.db.insert(notification).values({
				id: createId(),
				userId: found.assignedBy,
				type: "event",
				title: "Task Status Updated",
				message: `Task "${found.title}" marked as ${input.status}`,
				entityId: input.id,
			});

			return updated;
		}),

	// MANAGER: Delete a task
	delete: managerProcedure
		.input(z.object({ id: z.string() }))
		.mutation(async ({ ctx, input }) => {
			const found = await ctx.db.query.staffTask.findFirst({
				where: and(
					eq(staffTask.id, input.id),
					eq(staffTask.assignedBy, ctx.session.user.id),
				),
			});
			if (!found) throw new Error("Task not found or unauthorized");
			await ctx.db.delete(staffTask).where(eq(staffTask.id, input.id));
			return { success: true };
		}),
});
