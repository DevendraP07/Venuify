import { z } from "zod";
import { eq, and, ne, lte, gte, desc, inArray, isNull } from "drizzle-orm";
import { createId } from "@paralleldrive/cuid2";
import {
  createTRPCRouter,
  protectedProcedure,
  managerProcedure,
} from "@/server/api/trpc";
import { booking, eventHall, notification, systemLog } from "@/server/db/schema";

function generateBookingRef(): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `BK-${timestamp}-${random}`;
}

async function createNotification(
  db: typeof import("@/server/db").db,
  userId: string,
  type: "booking" | "payment" | "event" | "system" | "message",
  title: string,
  message: string,
  entityId?: string,
) {
  await db.insert(notification).values({
    id: createId(),
    userId,
    type,
    title,
    message,
    entityId,
  });
}

export const bookingRouter = createTRPCRouter({
  // CUSTOMER: Create a new booking
  create: protectedProcedure
    .input(
      z.object({
        hallId: z.string(),
        eventType: z.enum([
          "wedding", "birthday", "conference", "meeting",
          "concert", "exhibition", "other",
        ]),
        eventName: z.string().optional(),
        guestCount: z.number().min(1).optional(),
        startDate: z.date(),
        endDate: z.date(),
        totalAmount: z.string(),
        advanceAmount: z.string().optional(),
        specialRequests: z.string().optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      // Check for conflicts
      const conflicts = await ctx.db.query.booking.findMany({
        where: and(
          eq(booking.hallId, input.hallId),
          ne(booking.status, "cancelled"),
          ne(booking.status, "rejected"),
          lte(booking.startDate, input.endDate),
          gte(booking.endDate, input.startDate),
        ),
      });
      if (conflicts.length > 0) {
        throw new Error("Hall is not available for the selected dates");
      }

      const hall = await ctx.db.query.eventHall.findFirst({
        where: and(eq(eventHall.id, input.hallId), isNull(eventHall.deletedAt)),
      });
      if (!hall || !hall.isAvailable) {
        throw new Error("Hall is not available");
      }

      const id = createId();
      const bookingRef = generateBookingRef();

      const [newBooking] = await ctx.db
        .insert(booking)
        .values({
          id,
          customerId: ctx.session.user.id,
          hallId: input.hallId,
          bookingRef,
          eventType: input.eventType,
          eventName: input.eventName,
          guestCount: input.guestCount,
          startDate: input.startDate,
          endDate: input.endDate,
          totalAmount: input.totalAmount,
          advanceAmount: input.advanceAmount,
          specialRequests: input.specialRequests,
          status: "pending",
          paymentStatus: "pending",
        })
        .returning();

      // Notify manager
      await createNotification(
        ctx.db,
        hall.managerId,
        "booking",
        "New Booking Request",
        `A new booking (${bookingRef}) has been received for ${hall.name}`,
        id,
      );

      // Notify customer
      await createNotification(
        ctx.db,
        ctx.session.user.id,
        "booking",
        "Booking Submitted",
        `Your booking (${bookingRef}) has been submitted and is pending approval`,
        id,
      );

      // Log
      await ctx.db.insert(systemLog).values({
        id: createId(),
        actorId: ctx.session.user.id,
        action: "BOOKING_CREATED",
        entity: "booking",
        entityId: id,
        details: `Booking ${bookingRef} created for hall ${hall.name}`,
      });

      return newBooking;
    }),

  // CUSTOMER: Get my bookings
  myBookings: protectedProcedure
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
        where: and(
          eq(booking.customerId, ctx.session.user.id),
          input?.status ? eq(booking.status, input.status) : undefined,
        ),
        with: {
          hall: {
            columns: {
              id: true,
              name: true,
              location: true,
              images: true,
              hallType: true,
            },
          },
          payments: true,
          schedule: true,
        },
        orderBy: desc(booking.createdAt),
      });
    }),

  // MANAGER: Get all bookings for manager's halls
  // FIX: actually uses inArray(booking.hallId, hallIds) to filter correctly
  managerBookings: managerProcedure
    .input(
      z
        .object({
          status: z
            .enum(["pending", "approved", "rejected", "cancelled", "completed"])
            .optional(),
          hallId: z.string().optional(),
        })
        .optional(),
    )
    .query(async ({ ctx, input }) => {
      // Step 1: get all hall IDs that belong to this manager
      const managedHalls = await ctx.db.query.eventHall.findMany({
        where: and(
          eq(eventHall.managerId, ctx.session.user.id),
          isNull(eventHall.deletedAt),
        ),
        columns: { id: true },
      });

      const hallIds = managedHalls.map((h) => h.id);

      // If manager has no halls, return empty immediately
      if (hallIds.length === 0) return [];

      // Step 2: fetch bookings for those halls using inArray
      return ctx.db.query.booking.findMany({
        where: and(
          // FIX: was not filtering by hallIds at all before — now uses inArray
          input?.hallId
            ? eq(booking.hallId, input.hallId)
            : inArray(booking.hallId, hallIds),
          input?.status ? eq(booking.status, input.status) : undefined,
        ),
        with: {
          hall: {
            columns: {
              id: true,
              name: true,
              location: true,
              managerId: true,
            },
          },
          customer: {
            columns: {
              id: true,
              name: true,
              email: true,
              phone: true,
            },
          },
          payments: true,
        },
        orderBy: desc(booking.createdAt),
      });
    }),

  // Get booking by ID (customer or manager)
  getById: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      const found = await ctx.db.query.booking.findFirst({
        where: eq(booking.id, input.id),
        with: {
          hall: true,
          customer: {
            columns: {
              id: true,
              name: true,
              email: true,
              phone: true,
              address: true,
            },
          },
          payments: true,
          schedule: {
            with: {
              manager: { columns: { id: true, name: true } },
            },
          },
          tasks: {
            with: {
              assignedTo: { columns: { id: true, name: true } },
              assignedBy: { columns: { id: true, name: true } },
            },
          },
          messages: {
            with: {
              sender: { columns: { id: true, name: true, role: true } },
            },
            orderBy: (m, { asc }) => [asc(m.createdAt)],
          },
        },
      });
      if (!found) throw new Error("Booking not found");
      return found;
    }),

  // MANAGER: Approve or reject a booking
  updateStatus: managerProcedure
    .input(
      z.object({
        id: z.string(),
        status: z.enum(["approved", "rejected"]),
        rejectionReason: z.string().optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const found = await ctx.db.query.booking.findFirst({
        where: eq(booking.id, input.id),
        with: { hall: true },
      });
      if (!found) throw new Error("Booking not found");
      if (found.hall.managerId !== ctx.session.user.id)
        throw new Error("Unauthorized");

      const [updated] = await ctx.db
        .update(booking)
        .set({
          status: input.status,
          rejectionReason: input.rejectionReason,
          updatedAt: new Date(),
        })
        .where(eq(booking.id, input.id))
        .returning();

      // Notify customer
      await createNotification(
        ctx.db,
        found.customerId,
        "booking",
        input.status === "approved" ? "Booking Approved! 🎉" : "Booking Rejected",
        input.status === "approved"
          ? `Your booking (${found.bookingRef}) has been approved. Please proceed with payment.`
          : `Your booking (${found.bookingRef}) was rejected. Reason: ${input.rejectionReason ?? "Not specified"}`,
        input.id,
      );

      // Log
      await ctx.db.insert(systemLog).values({
        id: createId(),
        actorId: ctx.session.user.id,
        action: `BOOKING_${input.status.toUpperCase()}`,
        entity: "booking",
        entityId: input.id,
        details: `Booking ${found.bookingRef} ${input.status}`,
      });

      return updated;
    }),

  // CUSTOMER: Cancel a booking
  cancel: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const found = await ctx.db.query.booking.findFirst({
        where: and(
          eq(booking.id, input.id),
          eq(booking.customerId, ctx.session.user.id),
        ),
        with: { hall: true },
      });
      if (!found) throw new Error("Booking not found");
      if (!["pending", "approved"].includes(found.status)) {
        throw new Error("Booking cannot be cancelled at this stage");
      }

      const [cancelled] = await ctx.db
        .update(booking)
        .set({ status: "cancelled", updatedAt: new Date() })
        .where(eq(booking.id, input.id))
        .returning();

      // Notify manager
      await createNotification(
        ctx.db,
        found.hall.managerId,
        "booking",
        "Booking Cancelled",
        `Booking (${found.bookingRef}) has been cancelled by the customer`,
        input.id,
      );

      return cancelled;
    }),

  // MANAGER: Mark booking as completed
  complete: managerProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const found = await ctx.db.query.booking.findFirst({
        where: eq(booking.id, input.id),
        with: { hall: true },
      });
      if (!found) throw new Error("Booking not found");
      if (found.hall.managerId !== ctx.session.user.id)
        throw new Error("Unauthorized");

      const [completed] = await ctx.db
        .update(booking)
        .set({ status: "completed", updatedAt: new Date() })
        .where(eq(booking.id, input.id))
        .returning();

      await createNotification(
        ctx.db,
        found.customerId,
        "booking",
        "Event Completed",
        `Your event (${found.bookingRef}) has been marked as completed. Thank you!`,
        input.id,
      );

      return completed;
    }),
});