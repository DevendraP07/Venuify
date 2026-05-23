"use client";

import { format } from "date-fns";
import { CalendarCheck, Download } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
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

export default function AdminBookingsPage() {
	const [statusFilter, setStatusFilter] = useState("all");

	const { data: bookings, isLoading } = api.admin.allBookings.useQuery(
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

	const downloadReport = () => {
		if (!bookings) return;
		const csv = [
			"Ref,Customer,Hall,Event Type,Start Date,Status,Amount",
			...bookings.map(
				(b) =>
					`"${b.bookingRef}","${b.customer?.name}","${b.hall?.name}","${b.eventType}","${b.startDate ? format(new Date(b.startDate), "dd/MM/yyyy") : ""}","${b.status}","${b.totalAmount}"`,
			),
		].join("\n");
		const blob = new Blob([csv], { type: "text/csv" });
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = "all-bookings-report.csv";
		a.click();
		URL.revokeObjectURL(url);
		toast.success("Report downloaded!");
	};

	return (
		<div className="space-y-6 p-6">
			<div className="flex flex-wrap items-center justify-between gap-3">
				<div>
					<h1 className="font-bold text-2xl text-[#0d1f3c]">All Bookings</h1>
					<p className="mt-1 text-muted-foreground text-sm">
						Platform-wide booking overview
					</p>
				</div>
				<Button
					className="border-[#1a2f5e]/20 text-[#1a2f5e]"
					onClick={downloadReport}
					size="sm"
					variant="outline"
				>
					<Download className="mr-2 h-4 w-4" />
					Download Report
				</Button>
			</div>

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
				<div className="space-y-3">
					{[1, 2, 3, 4].map((i) => (
						<Skeleton className="h-24 rounded-xl" key={i} />
					))}
				</div>
			) : bookings?.length === 0 ? (
				<div className="py-20 text-center">
					<CalendarCheck className="mx-auto mb-3 h-12 w-12 text-muted-foreground" />
					<p className="text-muted-foreground">No bookings found.</p>
				</div>
			) : (
				<div className="space-y-3">
					{bookings?.map((b) => (
						<Card className="border-black/[0.07]" key={b.id}>
							<CardContent className="p-5">
								<div className="flex flex-wrap items-center justify-between gap-3">
									<div className="space-y-1">
										<div className="flex flex-wrap items-center gap-2">
											<p className="font-bold text-[#0d1f3c]">{b.bookingRef}</p>
											<Badge className={STATUS_COLORS[b.status] ?? ""}>
												{b.status}
											</Badge>
										</div>
										<p className="font-medium text-[#1a2f5e] text-sm">
											{b.hall?.name}
										</p>
										<p className="text-[#0d1f3c] text-sm">
											Customer: {b.customer?.name} · {b.customer?.email}
										</p>
										<p className="text-muted-foreground text-xs capitalize">
											{b.eventType} ·{" "}
											{b.startDate
												? format(new Date(b.startDate), "dd MMM yyyy")
												: ""}
										</p>
									</div>
									<p className="font-extrabold text-[#0d1f3c] text-xl">
										₹{Number(b.totalAmount).toLocaleString()}
									</p>
								</div>
							</CardContent>
						</Card>
					))}
				</div>
			)}
		</div>
	);
}
