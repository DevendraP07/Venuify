"use client";

import { format } from "date-fns";
import { ArrowRight, CalendarCheck, MapPin } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/trpc/react";

const STATUS_COLORS: Record<string, string> = {
	pending: "bg-yellow-100 text-yellow-700",
	approved: "bg-green-100 text-green-700",
	rejected: "bg-red-100 text-red-700",
	cancelled: "bg-gray-100 text-gray-600",
	completed: "bg-blue-100 text-blue-700",
};

const PAYMENT_STATUS_COLORS: Record<string, string> = {
	pending: "bg-yellow-50 text-yellow-600",
	advance_paid: "bg-blue-50 text-blue-600",
	fully_paid: "bg-green-50 text-green-600",
	overdue: "bg-red-50 text-red-600",
};

export default function CustomerBookingsPage() {
	const [statusFilter, setStatusFilter] = useState<string>("all");

	const { data: bookings, isLoading } = api.booking.myBookings.useQuery(
		statusFilter !== "all"
			? {
					status: statusFilter as
						| "pending"
						| "approved"
						| "rejected"
						| "cancelled"
						| "completed",
				}
			: undefined,
	);

	return (
		<div className="space-y-6 p-6">
			<div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
				<div>
					<h1 className="font-bold text-2xl text-[#0d1f3c]">My Bookings</h1>
					<p className="mt-1 text-muted-foreground text-sm">
						Track all your hall booking requests
					</p>
				</div>
				<Button asChild className="bg-[#1a2f5e] text-white hover:bg-[#243d7a]">
					<Link href="/customer/halls">+ New Booking</Link>
				</Button>
			</div>

			{/* Status Filter - PRD: Booking status filter */}
			<div className="flex flex-wrap gap-2">
				{[
					"all",
					"pending",
					"approved",
					"rejected",
					"cancelled",
					"completed",
				].map((s) => (
					<Button
						className={
							statusFilter === s
								? "bg-[#1a2f5e] text-white"
								: "border-black/10 text-[#555]"
						}
						key={s}
						onClick={() => setStatusFilter(s)}
						size="sm"
						variant={statusFilter === s ? "default" : "outline"}
					>
						{s === "all" ? "All" : s.charAt(0).toUpperCase() + s.slice(1)}
					</Button>
				))}
			</div>

			{isLoading ? (
				<div className="space-y-4">
					{[1, 2, 3].map((i) => (
						<Skeleton className="h-28 rounded-xl" key={i} />
					))}
				</div>
			) : bookings?.length === 0 ? (
				<div className="py-20 text-center">
					<CalendarCheck className="mx-auto mb-3 h-12 w-12 text-muted-foreground" />
					<p className="text-muted-foreground">No bookings found.</p>
					<Button asChild className="mt-4 bg-[#1a2f5e] text-white">
						<Link href="/customer/halls">Browse Halls</Link>
					</Button>
				</div>
			) : (
				<div className="space-y-4">
					{bookings?.map((b) => (
						<Card
							className="border-black/[0.07] transition hover:shadow-md"
							key={b.id}
						>
							<CardContent className="p-5">
								<div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
									<div className="space-y-1">
										<div className="flex flex-wrap items-center gap-2">
											<span className="font-bold text-[#0d1f3c]">
												{b.bookingRef}
											</span>
											<Badge className={STATUS_COLORS[b.status] ?? ""}>
												{b.status}
											</Badge>
											<Badge
												className={PAYMENT_STATUS_COLORS[b.paymentStatus] ?? ""}
												variant="outline"
											>
												{b.paymentStatus.replace("_", " ")}
											</Badge>
										</div>
										<p className="font-semibold text-[#1a2f5e] text-sm">
											{b.hall?.name}
										</p>
										<div className="flex items-center gap-1 text-muted-foreground text-xs">
											<MapPin className="h-3 w-3" />
											{b.hall?.location}
										</div>
										<p className="text-muted-foreground text-xs capitalize">
											{b.eventType}
											{b.eventName ? ` · ${b.eventName}` : ""} ·{" "}
											{b.startDate
												? format(new Date(b.startDate), "dd MMM yyyy, hh:mm a")
												: ""}
										</p>
									</div>
									<div className="flex flex-col items-end gap-2">
										<p className="font-extrabold text-[#0d1f3c] text-lg">
											₹{Number(b.totalAmount).toLocaleString()}
										</p>
										<Button
											asChild
											className="border-[#1a2f5e]/20 text-[#1a2f5e]"
											size="sm"
											variant="outline"
										>
											<Link href={`/customer/bookings/${b.id}`}>
												View Details <ArrowRight className="ml-1 h-3 w-3" />
											</Link>
										</Button>
										{b.status === "approved" &&
											b.paymentStatus === "pending" && (
												<Button
													asChild
													className="bg-[#c9a84c] font-bold text-[#0d1f3c] hover:bg-[#b8963e]"
													size="sm"
												>
													<Link
														href={`/customer/payments/new?bookingId=${b.id}`}
													>
														Pay Now
													</Link>
												</Button>
											)}
									</div>
								</div>
							</CardContent>
						</Card>
					))}
				</div>
			)}
		</div>
	);
}
