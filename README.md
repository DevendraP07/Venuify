# Venuify — Event Hall Booking & Event Scheduling System

A full-stack SaaS platform for booking event halls, scheduling events, managing staff tasks, processing payments, and coordinating communication between customers, hall managers, staff, and administrators.

---

## Tech Stack

- **Framework**: Next.js 15 + TypeScript (App Router)
- **Styling**: Tailwind CSS + Shadcn UI
- **Auth**: BetterAuth
- **Database**: DrizzleORM + Neon PostgreSQL
- **API**: tRPC + Next.js API Routes
- **Package Manager**: Bun
- **Linter/Formatter**: Biome

---

## Roles

| Role | Access |
|------|--------|
| **Customer** | Browse halls, book, schedule events, pay, messaging |
| **Hall Manager** | Manage halls, approve bookings, assign staff tasks, track payments |
| **Staff** | View & update assigned tasks, manage event execution |
| **Admin** | Full system access, user management, logs, broadcasts |

---

## Setup

### 1. Install dependencies
```bash
bun install
```

### 2. Environment variables
Copy `.env.example` to `.env` and fill in:
```bash
cp .env.example .env
```

```env
DATABASE_URL="postgresql://..."
BETTER_AUTH_URL="http://localhost:3000"
BETTER_AUTH_SECRET="your-secret"
NEXT_PUBLIC_BETTER_AUTH_URL="http://localhost:3000"
```

### 3. Push database schema
```bash
bun db:push
```

### 4. Run development server
```bash
bun dev
```

---

## Shadcn Components Required

Run these to add all required UI components:

```bash
bunx shadcn@latest add button input label card badge select checkbox separator skeleton toast sonner dialog alert-dialog switch textarea scroll-area tooltip
```

---

## Key Features (PRD-compliant)

### Customer
- Register with role dropdown (Customer/Manager/Staff)
- Show/Hide password + Remember Me on login
- Browse halls with availability filter, hall type filter, search
- Book halls with event type dropdown, date/time selection
- Event scheduling with setup type, services, priority dropdowns
- Dummy payment gateway: Card / UPI / Cash / Net Banking
- Advance (30%) or Full payment options
- Download booking confirmation & payment receipts (print)
- Notification filter: All / Important / Booking Updates
- In-app messaging with quick message templates

### Hall Manager
- Add/edit/delete halls with hall type dropdown (Small/Medium/Large/Luxury)
- Approve or reject bookings with reason
- Assign staff tasks with setup type, priority dropdowns
- Event schedule confirmation
- Payment tracking with financial report download (CSV)
- Booking report download (CSV)

### Staff
- View tasks filtered by Pending / In Progress / Completed
- Update task status (Start → Complete)
- Event overview with progress tracking
- Messaging with manager (quick templates)

### Admin
- Manage users: role update, suspend/activate, delete
- Export user list (CSV)
- Platform-wide bookings and halls overview
- System logs with download
- Security checklist display
- Broadcast notifications to targeted user roles

---

## Routes Structure

```
/                          → Landing page
/login                     → Login
/register                  → Register
/forgot-password           → Password reset request
/reset-password            → Password reset

/customer/dashboard        → Customer home
/customer/halls            → Browse halls
/customer/halls/[id]       → Hall detail + booking form
/customer/bookings         → My bookings
/customer/bookings/[id]    → Booking detail + schedule
/customer/bookings/[id]/confirmation → Printable confirmation
/customer/payments         → Payment history
/customer/payments/new     → Payment gateway UI
/customer/payments/[id]    → Receipt
/customer/messages         → Chat
/customer/notifications    → Notifications
/customer/profile          → Profile

/manager/dashboard         → Manager home
/manager/halls             → My halls
/manager/halls/new         → Add hall
/manager/halls/[id]        → Edit hall
/manager/bookings          → All bookings
/manager/bookings/[id]     → Booking detail + task assignment
/manager/schedule          → Event schedules
/manager/tasks             → Staff tasks
/manager/payments          → Payment tracking
/manager/messages          → Chat
/manager/notifications     → Notifications
/manager/profile           → Profile

/staff/dashboard           → Staff home
/staff/tasks               → My tasks
/staff/events              → My events
/staff/messages            → Chat
/staff/notifications       → Notifications
/staff/profile             → Profile

/admin/dashboard           → Admin home
/admin/users               → User management
/admin/halls               → All halls
/admin/bookings            → All bookings
/admin/logs                → System logs
/admin/security            → Security + broadcast
/admin/notifications       → Notifications
/admin/profile             → Profile
```

---

## Payment Note

No real payment gateway is used. The payment UI simulates Card, UPI, Cash, and Net Banking entry screens as per PRD requirements.

---

&copy; 2026 Venuify