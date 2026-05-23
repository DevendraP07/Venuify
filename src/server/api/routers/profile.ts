import { eq } from "drizzle-orm";
import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "@/server/api/trpc";
import { user } from "@/server/db/schema";

export const profileRouter = createTRPCRouter({
	// Get current user profile
	me: protectedProcedure.query(async ({ ctx }) => {
		const found = await ctx.db.query.user.findFirst({
			where: eq(user.id, ctx.session.user.id),
			columns: {
				id: true,
				name: true,
				email: true,
				phone: true,
				address: true,
				businessName: true,
				role: true,
				image: true,
				isActive: true,
				createdAt: true,
			},
		});
		if (!found) throw new Error("User not found");
		return found;
	}),

	// Update profile
	update: protectedProcedure
		.input(
			z.object({
				name: z.string().min(2).optional(),
				phone: z.string().optional(),
				address: z.string().optional(),
				businessName: z.string().optional(),
				image: z.string().optional(),
			}),
		)
		.mutation(async ({ ctx, input }) => {
			const [updated] = await ctx.db
				.update(user)
				.set({ ...input, updatedAt: new Date() })
				.where(eq(user.id, ctx.session.user.id))
				.returning({
					id: user.id,
					name: user.name,
					email: user.email,
					phone: user.phone,
					address: user.address,
					businessName: user.businessName,
					role: user.role,
					image: user.image,
				});
			return updated;
		}),

	// Get a user by ID (for messaging, task assignment etc)
	getById: protectedProcedure
		.input(z.object({ id: z.string() }))
		.query(async ({ ctx, input }) => {
			const found = await ctx.db.query.user.findFirst({
				where: eq(user.id, input.id),
				columns: {
					id: true,
					name: true,
					email: true,
					phone: true,
					role: true,
					image: true,
					businessName: true,
				},
			});
			if (!found) throw new Error("User not found");
			return found;
		}),

	// List staff members (for manager task assignment)
	listStaff: protectedProcedure.query(async ({ ctx }) => {
		return ctx.db.query.user.findMany({
			where: eq(user.role, "staff"),
			columns: {
				id: true,
				name: true,
				email: true,
				phone: true,
				image: true,
			},
		});
	}),
});
