"use client";

import { format } from "date-fns";
import {
	ArrowRight,
	Building2,
	CalendarCheck,
	CheckSquare,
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
	cancelled: "bg-gray-100 text-gray-600",
	completed: "bg-blue-100 text-blue-700",
};

export default function ManagerDashboard() {
	const { data: halls } = api.hall.myHalls.useQuery();
	const { data: bookings, isLoading: bLoading } =
		api.booking.managerBookings.useQuery();
	const { data: summary } = api.payment.financialSummary.useQuery();
	const { data: tasks } = api.task.managerTasks.useQuery();

	const pendingBookings = bookings?.filter((b) => b.status === "pending") ?? [];
	const pendingTasks = tasks?.filter((t) => t.status === "pending") ?? [];

	const stats = [
		{
			label: "My Halls",
			value: halls?.length ?? 0,
			icon: Building2,
			color: "text-[#1a2f5e]",
			bg: "bg-blue-50",
			href: "/manager/halls",
		},
		{
			label: "Pending Bookings",
			value: pendingBookings.length,
			icon: CalendarCheck,
			color: "text-[#c9a84c]",
			bg: "bg-amber-50",
			href: "/manager/bookings",
		},
		{
			label: "Total Revenue",
			value: `₹${((summary?.totalRevenue ?? 0) / 1000).toFixed(1)}K`,
			icon: CreditCard,
			color: "text-green-700",
			bg: "bg-green-50",
			href: "/manager/payments",
		},
		{
			label: "Pending Tasks",
			value: pendingTasks.length,
			icon: CheckSquare,
			color: "text-purple-700",
			bg: "bg-purple-50",
			href: "/manager/tasks",
		},
	];

	return (
		<div className="space-y-6 p-6">
			<div>
				<h1 className="font-bold text-2xl text-[#0d1f3c]">Manager Dashboard</h1>
				<p className="mt-1 text-muted-foreground text-sm">
					Overview of your halls, bookings and events
				</p>
			</div>

			<div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
				{stats.map((s) => {
					const Icon = s.icon;
					return (
						<Link href={s.href} key={s.label}>
							<Card className="cursor-pointer border-black/[0.07] transition hover:shadow-md">
								<CardContent className="p-5">
									<div className="flex items-center justify-between">
										<div>
											<p className="text-muted-foreground text-xs">{s.label}</p>
											<p className={`mt-1 font-extrabold text-2xl ${s.color}`}>
												{s.value}
											</p>
										</div>
										<div className={`rounded-xl p-3 ${s.bg}`}>
											<Icon className={`h-5 w-5 ${s.color}`} />
										</div>
									</div>
								</CardContent>
							</Card>
						</Link>
					);
				})}
			</div>

			<div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
				<Button
					asChild
					className="h-11 bg-[#1a2f5e] text-white hover:bg-[#243d7a]"
				>
					<Link href="/manager/halls/new">
						<Building2 className="mr-2 h-4 w-4" />
						Add New Hall
					</Link>
				</Button>
				<Button
					asChild
					className="h-11 border-[#1a2f5e]/20 text-[#1a2f5e]"
					variant="outline"
				>
					<Link href="/manager/bookings">
						<CalendarCheck className="mr-2 h-4 w-4" />
						Review Bookings
					</Link>
				</Button>
				<Button
					asChild
					className="h-11 border-[#1a2f5e]/20 text-[#1a2f5e]"
					variant="outline"
				>
					<Link href="/manager/tasks">
						<CheckSquare className="mr-2 h-4 w-4" />
						Assign Tasks
					</Link>
				</Button>
			</div>

			<div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
				<Card className="border-black/[0.07]">
					<CardHeader className="flex flex-row items-center justify-between pb-3">
						<CardTitle className="font-bold text-[#0d1f3c] text-base">
							Pending Approvals
						</CardTitle>
						<Button
							asChild
							className="text-[#1a2f5e]"
							size="sm"
							variant="ghost"
						>
							<Link href="/manager/bookings">
								View all <ArrowRight className="ml-1 h-3 w-3" />
							</Link>
						</Button>
					</CardHeader>
					<CardContent>
						{bLoading ? (
							<Skeleton className="h-32 rounded-lg" />
						) : pendingBookings.length === 0 ? (
							<p className="py-4 text-center text-muted-foreground text-sm">
								No pending bookings.
							</p>
						) : (
							<div className="space-y-3">
								{pendingBookings.slice(0, 4).map((b) => (
									<Link
										className="flex items-center justify-between rounded-lg border border-black/[0.06] bg-[#f7f8fc] px-4 py-3 transition hover:bg-[#eef0f8]"
										href={`/manager/bookings/${b.id}`}
										key={b.id}
									>
										<div>
											<p className="font-semibold text-[#0d1f3c] text-sm">
												{b.bookingRef}
											</p>
											<p className="text-muted-foreground text-xs">
												{b.customer?.name} · {b.hall?.name}
											</p>
											<p className="text-muted-foreground text-xs capitalize">
												{b.eventType} ·{" "}
												{b.startDate
													? format(new Date(b.startDate), "dd MMM yyyy")
													: ""}
											</p>
										</div>
										<div className="text-right">
											<Badge className={STATUS_COLORS[b.status] ?? ""}>
												{b.status}
											</Badge>
											<p className="mt-1 font-bold text-[#1a2f5e] text-sm">
												₹{Number(b.totalAmount).toLocaleString()}
											</p>
										</div>
									</Link>
								))}
							</div>
						)}
					</CardContent>
				</Card>

				<Card className="border-black/[0.07]">
					<CardHeader className="flex flex-row items-center justify-between pb-3">
						<CardTitle className="font-bold text-[#0d1f3c] text-base">
							Financial Overview
						</CardTitle>
						<Button
							asChild
							className="text-[#1a2f5e]"
							size="sm"
							variant="ghost"
						>
							<Link href="/manager/payments">
								View all <ArrowRight className="ml-1 h-3 w-3" />
							</Link>
						</Button>
					</CardHeader>
					<CardContent className="space-y-3">
						{[
							{
								label: "Total Revenue",
								value: `₹${(summary?.totalRevenue ?? 0).toLocaleString()}`,
								color: "text-green-700",
								bg: "bg-green-50",
							},
							{
								label: "Pending Dues",
								value: `₹${(summary?.pendingDues ?? 0).toLocaleString()}`,
								color: "text-amber-700",
								bg: "bg-amber-50",
							},
							{
								label: "Total Transactions",
								value: String(summary?.totalTransactions ?? 0),
								color: "text-[#1a2f5e]",
								bg: "bg-blue-50",
							},
							{
								label: "Paid Transactions",
								value: String(summary?.paidTransactions ?? 0),
								color: "text-green-700",
								bg: "bg-green-50",
							},
						].map((item) => (
							<div
								className={`flex items-center justify-between rounded-xl ${item.bg} px-4 py-3`}
								key={item.label}
							>
								<p className="text-muted-foreground text-sm">{item.label}</p>
								<p className={`font-extrabold text-lg ${item.color}`}>
									{item.value}
								</p>
							</div>
						))}
					</CardContent>
				</Card>
			</div>
		</div>
	);
}
