import { z } from "zod";
import { eq, and, gte, lte, ne, desc, isNull } from "drizzle-orm";
import { createId } from "@paralleldrive/cuid2";
import {
  createTRPCRouter,
  publicProcedure,
  protectedProcedure,
  managerProcedure,
} from "@/server/api/trpc";
import { eventHall, booking } from "@/server/db/schema";

export const hallRouter = createTRPCRouter({
  // PUBLIC: List all available halls with optional filters
  list: publicProcedure
    .input(
      z
        .object({
          search: z.string().optional(),
          hallType: z.enum(["small", "medium", "large", "luxury"]).optional(),
          minCapacity: z.number().optional(),
          maxCapacity: z.number().optional(),
          isAvailable: z.boolean().optional(),
        })
        .optional(),
    )
    .query(async ({ ctx, input }) => {
      const halls = await ctx.db.query.eventHall.findMany({
        where: and(
          // FIX: use isNull() instead of eq(col, null) — Drizzle does not accept null literal
          isNull(eventHall.deletedAt),
          input?.hallType ? eq(eventHall.hallType, input.hallType) : undefined,
          input?.isAvailable !== undefined
            ? eq(eventHall.isAvailable, input.isAvailable)
            : undefined,
        ),
        with: {
          manager: {
            columns: { id: true, name: true, email: true, phone: true },
          },
        },
        orderBy: desc(eventHall.createdAt),
      });
      return halls;
    }),

  // PUBLIC: Get a single hall by ID
  getById: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      const hall = await ctx.db.query.eventHall.findFirst({
        where: and(
          eq(eventHall.id, input.id),
          // FIX: isNull() — this was the root cause of "Hall not found"
          isNull(eventHall.deletedAt),
        ),
        with: {
          manager: {
            columns: {
              id: true,
              name: true,
              email: true,
              phone: true,
              address: true,
            },
          },
          bookings: {
            where: and(
              ne(booking.status, "cancelled"),
              ne(booking.status, "rejected"),
            ),
            columns: {
              id: true,
              startDate: true,
              endDate: true,
              status: true,
            },
          },
        },
      });

      if (!hall) throw new Error("Hall not found");
      return hall;
    }),

  // MANAGER: Get halls managed by the current user
  myHalls: managerProcedure.query(async ({ ctx }) => {
    return ctx.db.query.eventHall.findMany({
      where: and(
        eq(eventHall.managerId, ctx.session.user.id),
        // FIX: isNull()
        isNull(eventHall.deletedAt),
      ),
      with: {
        bookings: {
          columns: { id: true, status: true, paymentStatus: true },
        },
      },
      orderBy: desc(eventHall.createdAt),
    });
  }),

  // MANAGER: Create a new hall
  create: managerProcedure
    .input(
      z.object({
        name: z.string().min(2, "Name must be at least 2 characters"),
        description: z.string().optional(),
        hallType: z.enum(["small", "medium", "large", "luxury"]),
        capacity: z.number().min(1, "Capacity must be at least 1"),
        pricePerHour: z.string().min(1, "Price per hour is required"),
        pricePerDay: z.string().optional(),
        location: z.string().min(2, "Location is required"),
        address: z.string().optional(),
        facilities: z.array(z.string()).optional(),
        images: z.array(z.string()).optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const id = createId();
      const [hall] = await ctx.db
        .insert(eventHall)
        .values({
          id,
          managerId: ctx.session.user.id,
          name: input.name,
          description: input.description,
          hallType: input.hallType,
          capacity: input.capacity,
          pricePerHour: input.pricePerHour,
          pricePerDay: input.pricePerDay,
          location: input.location,
          address: input.address,
          facilities: input.facilities ? JSON.stringify(input.facilities) : null,
          images: input.images ? JSON.stringify(input.images) : null,
          isAvailable: true,
        })
        .returning();
      return hall;
    }),

  // MANAGER: Update hall details
  update: managerProcedure
    .input(
      z.object({
        id: z.string(),
        name: z.string().min(2).optional(),
        description: z.string().optional(),
        hallType: z.enum(["small", "medium", "large", "luxury"]).optional(),
        capacity: z.number().min(1).optional(),
        pricePerHour: z.string().optional(),
        pricePerDay: z.string().optional(),
        location: z.string().optional(),
        address: z.string().optional(),
        facilities: z.array(z.string()).optional(),
        images: z.array(z.string()).optional(),
        isAvailable: z.boolean().optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const { id, ...rest } = input;

      // Ensure manager owns this hall
      const existing = await ctx.db.query.eventHall.findFirst({
        where: and(
          eq(eventHall.id, id),
          eq(eventHall.managerId, ctx.session.user.id),
          isNull(eventHall.deletedAt),
        ),
      });
      if (!existing) throw new Error("Hall not found or unauthorized");

      const [updated] = await ctx.db
        .update(eventHall)
        .set({
          ...rest,
          facilities: rest.facilities
            ? JSON.stringify(rest.facilities)
            : existing.facilities,
          images: rest.images ? JSON.stringify(rest.images) : existing.images,
          updatedAt: new Date(),
        })
        .where(eq(eventHall.id, id))
        .returning();
      return updated;
    }),

  // MANAGER: Soft delete a hall
  delete: managerProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const existing = await ctx.db.query.eventHall.findFirst({
        where: and(
          eq(eventHall.id, input.id),
          eq(eventHall.managerId, ctx.session.user.id),
          isNull(eventHall.deletedAt),
        ),
      });
      if (!existing) throw new Error("Hall not found or unauthorized");

      const [deleted] = await ctx.db
        .update(eventHall)
        .set({ deletedAt: new Date(), isAvailable: false, updatedAt: new Date() })
        .where(eq(eventHall.id, input.id))
        .returning();
      return deleted;
    }),

  // Check hall availability for a date range
  checkAvailability: publicProcedure
    .input(
      z.object({
        hallId: z.string(),
        startDate: z.date(),
        endDate: z.date(),
      }),
    )
    .query(async ({ ctx, input }) => {
      const conflictingBookings = await ctx.db.query.booking.findMany({
        where: and(
          eq(booking.hallId, input.hallId),
          ne(booking.status, "cancelled"),
          ne(booking.status, "rejected"),
          lte(booking.startDate, input.endDate),
          gte(booking.endDate, input.startDate),
        ),
      });
      return {
        isAvailable: conflictingBookings.length === 0,
        conflicts: conflictingBookings,
      };
    }),
});