import { createId } from "@paralleldrive/cuid2";
import { and, desc, eq, or } from "drizzle-orm";
import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "@/server/api/trpc";
import { message } from "@/server/db/schema";

export const messageRouter = createTRPCRouter({
	// Send a message
	send: protectedProcedure
		.input(
			z.object({
				receiverId: z.string(),
				content: z.string().min(1),
				bookingId: z.string().optional(),
			}),
		)
		.mutation(async ({ ctx, input }) => {
			const id = createId();
			const [msg] = await ctx.db
				.insert(message)
				.values({
					id,
					senderId: ctx.session.user.id,
					receiverId: input.receiverId,
					bookingId: input.bookingId,
					content: input.content,
					status: "sent",
				})
				.returning();
			return msg;
		}),

	// Get conversation between two users
	conversation: protectedProcedure
		.input(
			z.object({ withUserId: z.string(), bookingId: z.string().optional() }),
		)
		.query(async ({ ctx, input }) => {
			return ctx.db.query.message.findMany({
				where: and(
					or(
						and(
							eq(message.senderId, ctx.session.user.id),
							eq(message.receiverId, input.withUserId),
						),
						and(
							eq(message.senderId, input.withUserId),
							eq(message.receiverId, ctx.session.user.id),
						),
					),
					input.bookingId ? eq(message.bookingId, input.bookingId) : undefined,
				),
				with: {
					sender: {
						columns: { id: true, name: true, role: true, image: true },
					},
				},
				orderBy: desc(message.createdAt),
			});
		}),

	// Get all my conversations (inbox)
	inbox: protectedProcedure.query(async ({ ctx }) => {
		return ctx.db.query.message.findMany({
			where: or(
				eq(message.senderId, ctx.session.user.id),
				eq(message.receiverId, ctx.session.user.id),
			),
			with: {
				sender: { columns: { id: true, name: true, role: true } },
				receiver: { columns: { id: true, name: true, role: true } },
				booking: { columns: { id: true, bookingRef: true } },
			},
			orderBy: desc(message.createdAt),
		});
	}),

	// Mark as read
	markRead: protectedProcedure
		.input(z.object({ id: z.string() }))
		.mutation(async ({ ctx, input }) => {
			const [updated] = await ctx.db
				.update(message)
				.set({ status: "read", readAt: new Date() })
				.where(
					and(
						eq(message.id, input.id),
						eq(message.receiverId, ctx.session.user.id),
					),
				)
				.returning();
			return updated;
		}),
});
