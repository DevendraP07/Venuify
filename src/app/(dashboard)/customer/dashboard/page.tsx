"use client";

import { format } from "date-fns";
import {
	ArrowRight,
	Bell,
	Building2,
	CalendarCheck,
	Clock,
	CreditCard,
} from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/trpc/react";

const STATUS_COLORS: Record<string, string> = {
	pending: "bg-yellow-100 text-yellow-700",
	approved: "bg-green-100 text-green-700",
	rejected: "bg-red-100 text-red-700",
	cancelled: "bg-gray-100 text-gray-700",
	completed: "bg-blue-100 text-blue-700",
};

export default function CustomerDashboard() {
	const { data: bookings, isLoading: bLoading } =
		api.booking.myBookings.useQuery();
	const { data: notifications } = api.notification.list.useQuery({
		unreadOnly: true,
	});
	const { data: payments } = api.payment.myPayments.useQuery();

	const stats = [
		{
			label: "Total Bookings",
			value: bookings?.length ?? 0,
			icon: CalendarCheck,
			color: "text-[#1a2f5e]",
			bg: "bg-blue-50",
		},
		{
			label: "Upcoming Events",
			value: bookings?.filter((b) => b.status === "approved").length ?? 0,
			icon: Clock,
			color: "text-[#c9a84c]",
			bg: "bg-amber-50",
		},
		{
			label: "Payments Made",
			value: payments?.length ?? 0,
			icon: CreditCard,
			color: "text-green-700",
			bg: "bg-green-50",
		},
		{
			label: "Unread Alerts",
			value: notifications?.length ?? 0,
			icon: Bell,
			color: "text-purple-700",
			bg: "bg-purple-50",
		},
	];

	return (
		<div className="space-y-6 p-6">
			<div>
				<h1 className="font-bold text-2xl text-[#0d1f3c]">My Dashboard</h1>
				<p className="mt-1 text-muted-foreground text-sm">
					Manage your bookings, events, and payments
				</p>
			</div>

			{/* Stats */}
			<div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
				{stats.map((s) => {
					const Icon = s.icon;
					return (
						<Card className="border-black/[0.07]" key={s.label}>
							<CardContent className="p-5">
								<div className="flex items-center justify-between">
									<div>
										<p className="text-muted-foreground text-xs">{s.label}</p>
										<p className={`mt-1 font-extrabold text-3xl ${s.color}`}>
											{s.value}
										</p>
									</div>
									<div className={`rounded-xl p-3 ${s.bg}`}>
										<Icon className={`h-5 w-5 ${s.color}`} />
									</div>
								</div>
							</CardContent>
						</Card>
					);
				})}
			</div>

			{/* Quick Actions */}
			<div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
				<Button
					asChild
					className="h-12 bg-[#1a2f5e] text-white hover:bg-[#243d7a]"
				>
					<Link href="/customer/halls">
						<Building2 className="mr-2 h-4 w-4" /> Browse & Book Halls
					</Link>
				</Button>
				<Button
					asChild
					className="h-12 border-[#1a2f5e]/20 text-[#1a2f5e]"
					variant="outline"
				>
					<Link href="/customer/bookings">
						<CalendarCheck className="mr-2 h-4 w-4" /> View My Bookings
					</Link>
				</Button>
				<Button
					asChild
					className="h-12 border-[#1a2f5e]/20 text-[#1a2f5e]"
					variant="outline"
				>
					<Link href="/customer/payments">
						<CreditCard className="mr-2 h-4 w-4" /> Payment History
					</Link>
				</Button>
			</div>

			{/* Recent Bookings */}
			<Card className="border-black/[0.07]">
				<CardHeader className="flex flex-row items-center justify-between pb-3">
					<CardTitle className="font-bold text-[#0d1f3c] text-base">
						Recent Bookings
					</CardTitle>
					<Button asChild className="text-[#1a2f5e]" size="sm" variant="ghost">
						<Link href="/customer/bookings">
							View all <ArrowRight className="ml-1 h-3 w-3" />
						</Link>
					</Button>
				</CardHeader>
				<CardContent>
					{bLoading ? (
						<div className="space-y-3">
							{[1, 2, 3].map((i) => (
								<Skeleton className="h-14 rounded-lg" key={i} />
							))}
						</div>
					) : bookings?.length === 0 ? (
						<div className="py-10 text-center">
							<p className="text-muted-foreground text-sm">No bookings yet.</p>
							<Button asChild className="mt-3 bg-[#1a2f5e] text-white">
								<Link href="/customer/halls">Book a Hall</Link>
							</Button>
						</div>
					) : (
						<div className="space-y-3">
							{bookings?.slice(0, 5).map((b) => (
								<Link
									className="flex items-center justify-between rounded-lg border border-black/[0.06] bg-[#f7f8fc] px-4 py-3 transition hover:bg-[#eef0f8]"
									href={`/customer/bookings/${b.id}`}
									key={b.id}
								>
									<div>
										<p className="font-semibold text-[#0d1f3c] text-sm">
											{b.bookingRef} · {b.hall?.name}
										</p>
										<p className="text-muted-foreground text-xs">
											{b.eventType} ·{" "}
											{b.startDate
												? format(new Date(b.startDate), "dd MMM yyyy")
												: ""}
										</p>
									</div>
									<Badge className={STATUS_COLORS[b.status] ?? ""}>
										{b.status}
									</Badge>
								</Link>
							))}
						</div>
					)}
				</CardContent>
			</Card>

			{/* Unread Notifications */}
			{(notifications?.length ?? 0) > 0 && (
				<Card className="border-black/[0.07]">
					<CardHeader className="flex flex-row items-center justify-between pb-3">
						<CardTitle className="font-bold text-[#0d1f3c] text-base">
							Unread Notifications
						</CardTitle>
						<Button
							asChild
							className="text-[#1a2f5e]"
							size="sm"
							variant="ghost"
						>
							<Link href="/customer/notifications">
								View all <ArrowRight className="ml-1 h-3 w-3" />
							</Link>
						</Button>
					</CardHeader>
					<CardContent className="space-y-2">
						{notifications?.slice(0, 3).map((n) => (
							<div
								className="rounded-lg border border-blue-100 bg-blue-50 px-4 py-3"
								key={n.id}
							>
								<p className="font-semibold text-[#0d1f3c] text-sm">
									{n.title}
								</p>
								<p className="mt-0.5 text-muted-foreground text-xs">
									{n.message}
								</p>
							</div>
						))}
					</CardContent>
				</Card>
			)}
		</div>
	);
}
