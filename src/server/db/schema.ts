import { relations } from "drizzle-orm";
import {
	boolean,
	index,
	integer,
	numeric,
	pgEnum,
	pgTable,
	text,
	timestamp,
} from "drizzle-orm/pg-core";

// ─────────────────────────────────────────────
// ENUMS
// ─────────────────────────────────────────────
export const userRoleEnum = pgEnum("user_role", [
	"customer",
	"hall_manager",
	"staff",
	"admin",
]);

export const hallTypeEnum = pgEnum("hall_type", [
	"small",
	"medium",
	"large",
	"luxury",
]);

export const bookingStatusEnum = pgEnum("booking_status", [
	"pending",
	"approved",
	"rejected",
	"cancelled",
	"completed",
]);

export const eventTypeEnum = pgEnum("event_type", [
	"wedding",
	"birthday",
	"conference",
	"meeting",
	"concert",
	"exhibition",
	"other",
]);

export const paymentStatusEnum = pgEnum("payment_status", [
	"pending",
	"advance_paid",
	"fully_paid",
	"overdue",
	"refunded",
]);

export const paymentMethodEnum = pgEnum("payment_method", [
	"cash",
	"card",
	"upi",
	"online",
]);

export const paymentTypeEnum = pgEnum("payment_type", ["advance", "full"]);

export const taskStatusEnum = pgEnum("task_status", [
	"pending",
	"in_progress",
	"completed",
]);

export const setupTypeEnum = pgEnum("setup_type", [
	"banquet",
	"theatre",
	"classroom",
	"cocktail",
	"custom",
]);

export const priorityEnum = pgEnum("priority_level", [
	"low",
	"medium",
	"high",
	"urgent",
]);

export const notificationTypeEnum = pgEnum("notification_type", [
	"booking",
	"payment",
	"event",
	"system",
	"message",
]);

export const messageStatusEnum = pgEnum("message_status", [
	"sent",
	"read",
	"archived",
]);

// ─────────────────────────────────────────────
// BETTER AUTH TABLES (DO NOT RENAME)
// ─────────────────────────────────────────────
export const user = pgTable("user", {
	id: text("id").primaryKey(),
	name: text("name").notNull(),
	email: text("email").notNull().unique(),
	emailVerified: boolean("email_verified")
		.$defaultFn(() => false)
		.notNull(),
	image: text("image"),
	createdAt: timestamp("created_at")
		.$defaultFn(() => new Date())
		.notNull(),
	updatedAt: timestamp("updated_at")
		.$defaultFn(() => new Date())
		.notNull(),
	// Additional fields
	role: userRoleEnum("role").default("customer").notNull(),
	phone: text("phone"),
	address: text("address"),
	businessName: text("business_name"),
	isActive: boolean("is_active")
		.$defaultFn(() => true)
		.notNull(),
	deletedAt: timestamp("deleted_at"),
});

export const session = pgTable("session", {
	id: text("id").primaryKey(),
	expiresAt: timestamp("expires_at").notNull(),
	token: text("token").notNull().unique(),
	createdAt: timestamp("created_at").notNull(),
	updatedAt: timestamp("updated_at").notNull(),
	ipAddress: text("ip_address"),
	userAgent: text("user_agent"),
	userId: text("user_id")
		.notNull()
		.references(() => user.id, { onDelete: "cascade" }),
});

export const account = pgTable("account", {
	id: text("id").primaryKey(),
	accountId: text("account_id").notNull(),
	providerId: text("provider_id").notNull(),
	userId: text("user_id")
		.notNull()
		.references(() => user.id, { onDelete: "cascade" }),
	accessToken: text("access_token"),
	refreshToken: text("refresh_token"),
	idToken: text("id_token"),
	accessTokenExpiresAt: timestamp("access_token_expires_at"),
	refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
	scope: text("scope"),
	password: text("password"),
	createdAt: timestamp("created_at").notNull(),
	updatedAt: timestamp("updated_at").notNull(),
});

export const verification = pgTable("verification", {
	id: text("id").primaryKey(),
	identifier: text("identifier").notNull(),
	value: text("value").notNull(),
	expiresAt: timestamp("expires_at").notNull(),
	createdAt: timestamp("created_at").$defaultFn(() => new Date()),
	updatedAt: timestamp("updated_at").$defaultFn(() => new Date()),
});

// ─────────────────────────────────────────────
// EVENT HALLS
// ─────────────────────────────────────────────
export const eventHall = pgTable(
	"event_hall",
	{
		id: text("id").primaryKey(),
		managerId: text("manager_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		name: text("name").notNull(),
		description: text("description"),
		hallType: hallTypeEnum("hall_type").notNull().default("medium"),
		capacity: integer("capacity").notNull(),
		pricePerHour: numeric("price_per_hour", {
			precision: 12,
			scale: 2,
		}).notNull(),
		pricePerDay: numeric("price_per_day", { precision: 12, scale: 2 }),
		location: text("location").notNull(),
		address: text("address"),
		facilities: text("facilities"), // JSON string array
		images: text("images"), // JSON string array of image URLs
		isAvailable: boolean("is_available")
			.$defaultFn(() => true)
			.notNull(),
		createdAt: timestamp("created_at")
			.$defaultFn(() => new Date())
			.notNull(),
		updatedAt: timestamp("updated_at")
			.$defaultFn(() => new Date())
			.notNull(),
		deletedAt: timestamp("deleted_at"),
	},
	(t) => [
		index("hall_manager_idx").on(t.managerId),
		index("hall_type_idx").on(t.hallType),
		index("hall_available_idx").on(t.isAvailable),
	],
);

// ─────────────────────────────────────────────
// BOOKINGS
// ─────────────────────────────────────────────
export const booking = pgTable(
	"booking",
	{
		id: text("id").primaryKey(),
		customerId: text("customer_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		hallId: text("hall_id")
			.notNull()
			.references(() => eventHall.id, { onDelete: "restrict" }),
		bookingRef: text("booking_ref").notNull().unique(),
		eventType: eventTypeEnum("event_type").notNull(),
		eventName: text("event_name"),
		guestCount: integer("guest_count"),
		startDate: timestamp("start_date").notNull(),
		endDate: timestamp("end_date").notNull(),
		totalAmount: numeric("total_amount", { precision: 12, scale: 2 }).notNull(),
		advanceAmount: numeric("advance_amount", { precision: 12, scale: 2 }),
		status: bookingStatusEnum("status").notNull().default("pending"),
		paymentStatus: paymentStatusEnum("payment_status")
			.notNull()
			.default("pending"),
		rejectionReason: text("rejection_reason"),
		specialRequests: text("special_requests"),
		createdAt: timestamp("created_at")
			.$defaultFn(() => new Date())
			.notNull(),
		updatedAt: timestamp("updated_at")
			.$defaultFn(() => new Date())
			.notNull(),
	},
	(t) => [
		index("booking_customer_idx").on(t.customerId),
		index("booking_hall_idx").on(t.hallId),
		index("booking_status_idx").on(t.status),
		index("booking_dates_idx").on(t.startDate, t.endDate),
		index("booking_ref_idx").on(t.bookingRef),
	],
);

// ─────────────────────────────────────────────
// EVENT SCHEDULE (linked to booking)
// ─────────────────────────────────────────────
export const eventSchedule = pgTable(
	"event_schedule",
	{
		id: text("id").primaryKey(),
		bookingId: text("booking_id")
			.notNull()
			.references(() => booking.id, { onDelete: "cascade" }),
		managerId: text("manager_id").references(() => user.id, {
			onDelete: "set null",
		}),
		eventType: eventTypeEnum("event_type").notNull(),
		setupType: setupTypeEnum("setup_type").notNull().default("banquet"),
		priority: priorityEnum("priority_level").notNull().default("medium"),
		scheduledStart: timestamp("scheduled_start").notNull(),
		scheduledEnd: timestamp("scheduled_end").notNull(),
		services: text("services"), // JSON array of selected services
		notes: text("notes"),
		isConfirmed: boolean("is_confirmed")
			.$defaultFn(() => false)
			.notNull(),
		createdAt: timestamp("created_at")
			.$defaultFn(() => new Date())
			.notNull(),
		updatedAt: timestamp("updated_at")
			.$defaultFn(() => new Date())
			.notNull(),
	},
	(t) => [
		index("schedule_booking_idx").on(t.bookingId),
		index("schedule_manager_idx").on(t.managerId),
		index("schedule_dates_idx").on(t.scheduledStart, t.scheduledEnd),
	],
);

// ─────────────────────────────────────────────
// PAYMENTS
// ─────────────────────────────────────────────
export const payment = pgTable(
	"payment",
	{
		id: text("id").primaryKey(),
		bookingId: text("booking_id")
			.notNull()
			.references(() => booking.id, { onDelete: "cascade" }),
		customerId: text("customer_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		paymentRef: text("payment_ref").notNull().unique(),
		amount: numeric("amount", { precision: 12, scale: 2 }).notNull(),
		paymentType: paymentTypeEnum("payment_type").notNull().default("advance"),
		method: paymentMethodEnum("method").notNull().default("online"),
		status: paymentStatusEnum("status").notNull().default("pending"),
		// Dummy payment fields (no real gateway)
		cardHolderName: text("card_holder_name"),
		cardLastFour: text("card_last_four"),
		upiId: text("upi_id"),
		transactionId: text("transaction_id"),
		remarks: text("remarks"),
		paidAt: timestamp("paid_at"),
		createdAt: timestamp("created_at")
			.$defaultFn(() => new Date())
			.notNull(),
		updatedAt: timestamp("updated_at")
			.$defaultFn(() => new Date())
			.notNull(),
	},
	(t) => [
		index("payment_booking_idx").on(t.bookingId),
		index("payment_customer_idx").on(t.customerId),
		index("payment_status_idx").on(t.status),
		index("payment_ref_idx").on(t.paymentRef),
		index("payment_date_idx").on(t.createdAt),
	],
);

// ─────────────────────────────────────────────
// STAFF TASKS
// ─────────────────────────────────────────────
export const staffTask = pgTable(
	"staff_task",
	{
		id: text("id").primaryKey(),
		bookingId: text("booking_id")
			.notNull()
			.references(() => booking.id, { onDelete: "cascade" }),
		assignedTo: text("assigned_to")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		assignedBy: text("assigned_by")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		title: text("title").notNull(),
		description: text("description"),
		setupType: setupTypeEnum("setup_type").notNull().default("banquet"),
		status: taskStatusEnum("status").notNull().default("pending"),
		priority: priorityEnum("priority_level").notNull().default("medium"),
		dueDate: timestamp("due_date"),
		completedAt: timestamp("completed_at"),
		createdAt: timestamp("created_at")
			.$defaultFn(() => new Date())
			.notNull(),
		updatedAt: timestamp("updated_at")
			.$defaultFn(() => new Date())
			.notNull(),
	},
	(t) => [
		index("task_assigned_to_idx").on(t.assignedTo),
		index("task_assigned_by_idx").on(t.assignedBy),
		index("task_booking_idx").on(t.bookingId),
		index("task_status_idx").on(t.status),
	],
);

// ─────────────────────────────────────────────
// MESSAGES / COMMUNICATION
// ─────────────────────────────────────────────
export const message = pgTable(
	"message",
	{
		id: text("id").primaryKey(),
		bookingId: text("booking_id").references(() => booking.id, {
			onDelete: "cascade",
		}),
		senderId: text("sender_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		receiverId: text("receiver_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		content: text("content").notNull(),
		status: messageStatusEnum("status").notNull().default("sent"),
		createdAt: timestamp("created_at")
			.$defaultFn(() => new Date())
			.notNull(),
		readAt: timestamp("read_at"),
	},
	(t) => [
		index("message_sender_idx").on(t.senderId),
		index("message_receiver_idx").on(t.receiverId),
		index("message_booking_idx").on(t.bookingId),
	],
);

// ─────────────────────────────────────────────
// NOTIFICATIONS
// ─────────────────────────────────────────────
export const notification = pgTable(
	"notification",
	{
		id: text("id").primaryKey(),
		userId: text("user_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		type: notificationTypeEnum("type").notNull().default("system"),
		title: text("title").notNull(),
		message: text("message").notNull(),
		entityId: text("entity_id"),
		isRead: boolean("is_read")
			.$defaultFn(() => false)
			.notNull(),
		createdAt: timestamp("created_at")
			.$defaultFn(() => new Date())
			.notNull(),
		readAt: timestamp("read_at"),
	},
	(t) => [
		index("notif_user_idx").on(t.userId),
		index("notif_read_idx").on(t.userId, t.isRead),
		index("notif_type_idx").on(t.type),
	],
);

// ─────────────────────────────────────────────
// SYSTEM LOGS (Admin)
// ─────────────────────────────────────────────
export const systemLog = pgTable(
	"system_log",
	{
		id: text("id").primaryKey(),
		actorId: text("actor_id").references(() => user.id, {
			onDelete: "set null",
		}),
		action: text("action").notNull(),
		entity: text("entity"),
		entityId: text("entity_id"),
		details: text("details"),
		ipAddress: text("ip_address"),
		createdAt: timestamp("created_at")
			.$defaultFn(() => new Date())
			.notNull(),
	},
	(t) => [
		index("log_actor_idx").on(t.actorId),
		index("log_action_idx").on(t.action),
		index("log_created_idx").on(t.createdAt),
	],
);

// ─────────────────────────────────────────────
// RELATIONS
// ─────────────────────────────────────────────
export const userRelations = relations(user, ({ many }) => ({
	sessions: many(session),
	accounts: many(account),
	managedHalls: many(eventHall),
	bookings: many(booking),
	payments: many(payment),
	assignedTasks: many(staffTask, { relationName: "staffTasks" }),
	createdTasks: many(staffTask, { relationName: "managerTasks" }),
	sentMessages: many(message, { relationName: "sentMessages" }),
	receivedMessages: many(message, { relationName: "receivedMessages" }),
	notifications: many(notification),
	systemLogs: many(systemLog),
	managedSchedules: many(eventSchedule),
}));

export const sessionRelations = relations(session, ({ one }) => ({
	user: one(user, { fields: [session.userId], references: [user.id] }),
}));

export const accountRelations = relations(account, ({ one }) => ({
	user: one(user, { fields: [account.userId], references: [user.id] }),
}));

export const eventHallRelations = relations(eventHall, ({ one, many }) => ({
	manager: one(user, { fields: [eventHall.managerId], references: [user.id] }),
	bookings: many(booking),
}));

export const bookingRelations = relations(booking, ({ one, many }) => ({
	customer: one(user, { fields: [booking.customerId], references: [user.id] }),
	hall: one(eventHall, {
		fields: [booking.hallId],
		references: [eventHall.id],
	}),
	payments: many(payment),
	schedule: many(eventSchedule),
	tasks: many(staffTask),
	messages: many(message),
}));

export const eventScheduleRelations = relations(eventSchedule, ({ one }) => ({
	booking: one(booking, {
		fields: [eventSchedule.bookingId],
		references: [booking.id],
	}),
	manager: one(user, {
		fields: [eventSchedule.managerId],
		references: [user.id],
	}),
}));

export const paymentRelations = relations(payment, ({ one }) => ({
	booking: one(booking, {
		fields: [payment.bookingId],
		references: [booking.id],
	}),
	customer: one(user, { fields: [payment.customerId], references: [user.id] }),
}));

export const staffTaskRelations = relations(staffTask, ({ one }) => ({
	booking: one(booking, {
		fields: [staffTask.bookingId],
		references: [booking.id],
	}),
	assignedTo: one(user, {
		fields: [staffTask.assignedTo],
		references: [user.id],
		relationName: "staffTasks",
	}),
	assignedBy: one(user, {
		fields: [staffTask.assignedBy],
		references: [user.id],
		relationName: "managerTasks",
	}),
}));

export const messageRelations = relations(message, ({ one }) => ({
	booking: one(booking, {
		fields: [message.bookingId],
		references: [booking.id],
	}),
	sender: one(user, {
		fields: [message.senderId],
		references: [user.id],
		relationName: "sentMessages",
	}),
	receiver: one(user, {
		fields: [message.receiverId],
		references: [user.id],
		relationName: "receivedMessages",
	}),
}));

export const notificationRelations = relations(notification, ({ one }) => ({
	user: one(user, { fields: [notification.userId], references: [user.id] }),
}));

export const systemLogRelations = relations(systemLog, ({ one }) => ({
	actor: one(user, { fields: [systemLog.actorId], references: [user.id] }),
}));
