"use client";

import { format } from "date-fns";
import { ArrowRight, CheckCircle, Download, XCircle } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/trpc/react";

const STATUS_COLORS: Record<string, string> = {
	pending: "bg-yellow-100 text-yellow-700",
	approved: "bg-green-100 text-green-700",
	rejected: "bg-red-100 text-red-700",
	cancelled: "bg-gray-100 text-gray-600",
	completed: "bg-blue-100 text-blue-700",
};

export default function ManagerBookingsPage() {
	const [statusFilter, setStatusFilter] = useState("all");
	const [rejectDialog, setRejectDialog] = useState<{
		open: boolean;
		bookingId: string;
		bookingRef: string;
	}>({ open: false, bookingId: "", bookingRef: "" });
	const [rejectReason, setRejectReason] = useState("");
	const utils = api.useUtils();

	const { data: bookings, isLoading } = api.booking.managerBookings.useQuery(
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

	const updateStatus = api.booking.updateStatus.useMutation({
		onSuccess: (_, vars) => {
			toast.success(`Booking ${vars.status}`);
			setRejectDialog({ open: false, bookingId: "", bookingRef: "" });
			setRejectReason("");
			void utils.booking.managerBookings.invalidate();
		},
		onError: (e) => toast.error(e.message),
	});

	// PRD: Download booking report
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
		a.download = "bookings-report.csv";
		a.click();
		URL.revokeObjectURL(url);
		toast.success("Report downloaded!");
	};

	return (
		<div className="space-y-6 p-6">
			<div className="flex flex-wrap items-center justify-between gap-3">
				<div>
					<h1 className="font-bold text-2xl text-[#0d1f3c]">
						Booking Management
					</h1>
					<p className="mt-1 text-muted-foreground text-sm">
						Approve, reject and manage booking requests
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

			{/* Status filters - PRD: Pending/Approved/Rejected */}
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
						<Skeleton className="h-32 rounded-xl" key={i} />
					))}
				</div>
			) : bookings?.length === 0 ? (
				<div className="py-20 text-center">
					<p className="text-muted-foreground">No bookings found.</p>
				</div>
			) : (
				<div className="space-y-4">
					{bookings?.map((b) => (
						<Card className="border-black/[0.07]" key={b.id}>
							<CardContent className="p-5">
								<div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
									<div className="space-y-1">
										<div className="flex flex-wrap items-center gap-2">
											<span className="font-bold text-[#0d1f3c]">
												{b.bookingRef}
											</span>
											<Badge className={STATUS_COLORS[b.status] ?? ""}>
												{b.status}
											</Badge>
										</div>
										<p className="font-semibold text-[#1a2f5e] text-sm">
											{b.hall?.name}
										</p>
										<p className="text-[#0d1f3c] text-sm">
											{b.customer?.name} · {b.customer?.email}
										</p>
										<p className="text-muted-foreground text-xs capitalize">
											{b.eventType} ·{" "}
											{b.startDate
												? format(new Date(b.startDate), "dd MMM yyyy, hh:mm a")
												: ""}
										</p>
										<p className="text-muted-foreground text-xs">
											{b.guestCount ? `${b.guestCount} guests` : ""}
										</p>
									</div>
									<div className="flex flex-col items-end gap-2">
										<p className="font-extrabold text-[#0d1f3c] text-xl">
											₹{Number(b.totalAmount).toLocaleString()}
										</p>
										<div className="flex flex-wrap gap-2">
											<Button
												asChild
												className="border-[#1a2f5e]/20 text-[#1a2f5e]"
												size="sm"
												variant="outline"
											>
												<Link href={`/manager/bookings/${b.id}`}>
													Details <ArrowRight className="ml-1 h-3 w-3" />
												</Link>
											</Button>
											{b.status === "pending" && (
												<>
													<Button
														className="bg-green-600 text-white hover:bg-green-700"
														onClick={() =>
															updateStatus.mutate({
																id: b.id,
																status: "approved",
															})
														}
														size="sm"
													>
														<CheckCircle className="mr-1.5 h-3.5 w-3.5" />
														Approve
													</Button>
													<Button
														className="border-red-200 text-red-600 hover:bg-red-50"
														onClick={() =>
															setRejectDialog({
																open: true,
																bookingId: b.id,
																bookingRef: b.bookingRef,
															})
														}
														size="sm"
														variant="outline"
													>
														<XCircle className="mr-1.5 h-3.5 w-3.5" />
														Reject
													</Button>
												</>
											)}
											{b.status === "approved" && (
												<Button
													className="bg-blue-600 text-white hover:bg-blue-700"
													onClick={() =>
														updateStatus.mutate({
															id: b.id,
															status: "approved",
														})
													}
													size="sm"
												>
													Mark Complete
												</Button>
											)}
										</div>
									</div>
								</div>
							</CardContent>
						</Card>
					))}
				</div>
			)}

			{/* Reject Dialog */}
			<Dialog
				onOpenChange={(o) =>
					!o && setRejectDialog({ open: false, bookingId: "", bookingRef: "" })
				}
				open={rejectDialog.open}
			>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>Reject Booking {rejectDialog.bookingRef}</DialogTitle>
					</DialogHeader>
					<div className="space-y-3">
						<Label>Reason for rejection</Label>
						<Input
							onChange={(e) => setRejectReason(e.target.value)}
							placeholder="Enter reason..."
							value={rejectReason}
						/>
						<div className="flex justify-end gap-2">
							<Button
								onClick={() =>
									setRejectDialog({
										open: false,
										bookingId: "",
										bookingRef: "",
									})
								}
								variant="outline"
							>
								Cancel
							</Button>
							<Button
								className="bg-red-600 text-white hover:bg-red-700"
								onClick={() =>
									updateStatus.mutate({
										id: rejectDialog.bookingId,
										status: "rejected",
										rejectionReason: rejectReason,
									})
								}
							>
								Confirm Reject
							</Button>
						</div>
					</div>
				</DialogContent>
			</Dialog>
		</div>
	);
}
