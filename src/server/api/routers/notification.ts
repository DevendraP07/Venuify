import { and, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "@/server/api/trpc";
import { notification } from "@/server/db/schema";

export const notificationRouter = createTRPCRouter({
	// Get my notifications
	list: protectedProcedure
		.input(
			z
				.object({
					type: z
						.enum(["booking", "payment", "event", "system", "message"])
						.optional(),
					unreadOnly: z.boolean().optional(),
				})
				.optional(),
		)
		.query(async ({ ctx, input }) => {
			return ctx.db.query.notification.findMany({
				where: and(
					eq(notification.userId, ctx.session.user.id),
					input?.type ? eq(notification.type, input.type) : undefined,
					input?.unreadOnly ? eq(notification.isRead, false) : undefined,
				),
				orderBy: desc(notification.createdAt),
			});
		}),

	// Unread count
	unreadCount: protectedProcedure.query(async ({ ctx }) => {
		const unread = await ctx.db.query.notification.findMany({
			where: and(
				eq(notification.userId, ctx.session.user.id),
				eq(notification.isRead, false),
			),
			columns: { id: true },
		});
		return { count: unread.length };
	}),

	// Mark one as read
	markRead: protectedProcedure
		.input(z.object({ id: z.string() }))
		.mutation(async ({ ctx, input }) => {
			const [updated] = await ctx.db
				.update(notification)
				.set({ isRead: true, readAt: new Date() })
				.where(
					and(
						eq(notification.id, input.id),
						eq(notification.userId, ctx.session.user.id),
					),
				)
				.returning();
			return updated;
		}),

	// Mark all as read
	markAllRead: protectedProcedure.mutation(async ({ ctx }) => {
		await ctx.db
			.update(notification)
			.set({ isRead: true, readAt: new Date() })
			.where(
				and(
					eq(notification.userId, ctx.session.user.id),
					eq(notification.isRead, false),
				),
			);
		return { success: true };
	}),

	// Delete a notification
	delete: protectedProcedure
		.input(z.object({ id: z.string() }))
		.mutation(async ({ ctx, input }) => {
			await ctx.db
				.delete(notification)
				.where(
					and(
						eq(notification.id, input.id),
						eq(notification.userId, ctx.session.user.id),
					),
				);
			return { success: true };
		}),
});
