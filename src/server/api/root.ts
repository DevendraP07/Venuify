import { createCallerFactory, createTRPCRouter } from "@/server/api/trpc";
import { hallRouter } from "@/server/api/routers/hall";
import { bookingRouter } from "@/server/api/routers/booking";
import { paymentRouter } from "@/server/api/routers/payment";
import { notificationRouter } from "@/server/api/routers/notification";
import { profileRouter } from "@/server/api/routers/profile";
import { taskRouter } from "@/server/api/routers/task";
import { messageRouter } from "@/server/api/routers/message";
import { adminRouter } from "@/server/api/routers/admin";
import { scheduleRouter } from "@/server/api/routers/schedule";
import { authRouter } from "@/server/api/routers/auth";

export const appRouter = createTRPCRouter({
  hall: hallRouter,
  booking: bookingRouter,
  payment: paymentRouter,
  notification: notificationRouter,
  profile: profileRouter,
  task: taskRouter,
  message: messageRouter,
  admin: adminRouter,
  schedule: scheduleRouter,
  auth: authRouter,
});

export type AppRouter = typeof appRouter;
export const createCaller = createCallerFactory(appRouter);