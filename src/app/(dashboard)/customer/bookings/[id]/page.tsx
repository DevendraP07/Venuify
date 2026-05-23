"use client";

import { format } from "date-fns";
import { CheckCircle2, CreditCard, Loader2, MessageSquare } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/trpc/react";

const STATUS_COLORS: Record<string, string> = {
	pending: "bg-yellow-100 text-yellow-700",
	approved: "bg-green-100 text-green-700",
	rejected: "bg-red-100 text-red-700",
	cancelled: "bg-gray-100 text-gray-600",
	completed: "bg-blue-100 text-blue-700",
};

const SERVICES = [
	"Catering",
	"Decoration",
	"Sound System",
	"Lighting",
	"Photography",
	"Videography",
	"Security",
	"Valet Parking",
	"DJ",
	"Flower Arrangements",
];
const SETUP_TYPES = ["banquet", "theatre", "classroom", "cocktail", "custom"];
const EVENT_TYPES = [
	"wedding",
	"birthday",
	"conference",
	"meeting",
	"concert",
	"exhibition",
	"other",
];

export default function BookingDetailPage() {
	const params = useParams();
	const _router = useRouter();
	const bookingId = params.id as string;
	const utils = api.useUtils();

	const [scheduleOpen, setScheduleOpen] = useState(false);
	const [scheduleForm, setScheduleForm] = useState({
		eventType: "wedding",
		setupType: "banquet",
		priority: "medium",
		scheduledStart: "",
		scheduledEnd: "",
		services: [] as string[],
		notes: "",
	});
	const [schedLoading, setSchedLoading] = useState(false);

	const { data: booking, isLoading } = api.booking.getById.useQuery({
		id: bookingId,
	});
	const cancelBooking = api.booking.cancel.useMutation({
		onSuccess: () => {
			toast.success("Booking cancelled");
			void utils.booking.getById.invalidate({ id: bookingId });
		},
		onError: (e) => toast.error(e.message),
	});
	const createSchedule = api.schedule.create.useMutation();

	const handleScheduleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!scheduleForm.scheduledStart || !scheduleForm.scheduledEnd) {
			toast.error("Select schedule dates");
			return;
		}
		setSchedLoading(true);
		try {
			await createSchedule.mutateAsync({
				bookingId,
				eventType: scheduleForm.eventType as
					| "wedding"
					| "birthday"
					| "conference"
					| "meeting"
					| "concert"
					| "exhibition"
					| "other",
				setupType: scheduleForm.setupType as
					| "banquet"
					| "theatre"
					| "classroom"
					| "cocktail"
					| "custom",
				priority: scheduleForm.priority as "low" | "medium" | "high" | "urgent",
				scheduledStart: new Date(scheduleForm.scheduledStart),
				scheduledEnd: new Date(scheduleForm.scheduledEnd),
				services: scheduleForm.services,
				notes: scheduleForm.notes,
			});
			toast.success("Event schedule submitted!");
			setScheduleOpen(false);
			void utils.booking.getById.invalidate({ id: bookingId });
		} catch (err: unknown) {
			toast.error(
				err instanceof Error ? err.message : "Failed to create schedule",
			);
		} finally {
			setSchedLoading(false);
		}
	};

	const toggleService = (service: string) => {
		setScheduleForm((p) => ({
			...p,
			services: p.services.includes(service)
				? p.services.filter((s) => s !== service)
				: [...p.services, service],
		}));
	};

	if (isLoading)
		return (
			<div className="space-y-4 p-6">
				{[1, 2, 3].map((i) => (
					<Skeleton className="h-32 rounded-xl" key={i} />
				))}
			</div>
		);
	if (!booking)
		return (
			<div className="p-6 text-center text-muted-foreground">
				Booking not found.
			</div>
		);

	return (
		<div className="space-y-6 p-6">
			<div className="flex flex-wrap items-center gap-3">
				<Button
					asChild
					className="text-muted-foreground"
					size="sm"
					variant="ghost"
				>
					<Link href="/customer/bookings">← Back</Link>
				</Button>
				<h1 className="font-bold text-[#0d1f3c] text-xl">
					{booking.bookingRef}
				</h1>
				<Badge className={STATUS_COLORS[booking.status] ?? ""}>
					{booking.status}
				</Badge>
			</div>

			<div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
				<div className="space-y-5 lg:col-span-2">
					{/* Booking Info */}
					<Card className="border-black/[0.07]">
						<CardHeader>
							<CardTitle className="text-[#0d1f3c] text-base">
								Booking Details
							</CardTitle>
						</CardHeader>
						<CardContent className="grid grid-cols-2 gap-4 text-sm">
							<div>
								<p className="text-muted-foreground text-xs">Hall</p>
								<p className="font-semibold">{booking.hall?.name}</p>
							</div>
							<div>
								<p className="text-muted-foreground text-xs">Location</p>
								<p className="font-semibold">{booking.hall?.location}</p>
							</div>
							<div>
								<p className="text-muted-foreground text-xs">Event Type</p>
								<p className="font-semibold capitalize">{booking.eventType}</p>
							</div>
							<div>
								<p className="text-muted-foreground text-xs">Event Name</p>
								<p className="font-semibold">{booking.eventName ?? "—"}</p>
							</div>
							<div>
								<p className="text-muted-foreground text-xs">Start</p>
								<p className="font-semibold">
									{booking.startDate
										? format(
												new Date(booking.startDate),
												"dd MMM yyyy, hh:mm a",
											)
										: "—"}
								</p>
							</div>
							<div>
								<p className="text-muted-foreground text-xs">End</p>
								<p className="font-semibold">
									{booking.endDate
										? format(new Date(booking.endDate), "dd MMM yyyy, hh:mm a")
										: "—"}
								</p>
							</div>
							<div>
								<p className="text-muted-foreground text-xs">Guests</p>
								<p className="font-semibold">{booking.guestCount ?? "—"}</p>
							</div>
							<div>
								<p className="text-muted-foreground text-xs">Total Amount</p>
								<p className="font-bold text-[#1a2f5e]">
									₹{Number(booking.totalAmount).toLocaleString()}
								</p>
							</div>
							{booking.specialRequests && (
								<div className="col-span-2">
									<p className="text-muted-foreground text-xs">
										Special Requests
									</p>
									<p className="font-semibold">{booking.specialRequests}</p>
								</div>
							)}
							{booking.status === "rejected" && booking.rejectionReason && (
								<div className="col-span-2 rounded-lg border border-red-200 bg-red-50 p-3">
									<p className="font-medium text-red-600 text-xs">
										Rejection Reason
									</p>
									<p className="mt-0.5 text-red-700 text-sm">
										{booking.rejectionReason}
									</p>
								</div>
							)}
						</CardContent>
					</Card>

					{/* Event Schedules */}
					<Card className="border-black/[0.07]">
						<CardHeader className="flex flex-row items-center justify-between">
							<CardTitle className="text-[#0d1f3c] text-base">
								Event Schedule
							</CardTitle>
							{booking.status === "approved" && (
								<Dialog onOpenChange={setScheduleOpen} open={scheduleOpen}>
									<DialogTrigger asChild>
										<Button className="bg-[#1a2f5e] text-white" size="sm">
											+ Add Schedule
										</Button>
									</DialogTrigger>
									<DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
										<DialogHeader>
											<DialogTitle>Schedule Event Details</DialogTitle>
										</DialogHeader>
										<form
											className="mt-2 space-y-4"
											onSubmit={handleScheduleSubmit}
										>
											<div className="grid grid-cols-2 gap-3">
												{/* Event type dropdown - PRD */}
												<div className="space-y-1.5">
													<Label>Event Type</Label>
													<Select
														onValueChange={(v) =>
															setScheduleForm((p) => ({ ...p, eventType: v }))
														}
														value={scheduleForm.eventType}
													>
														<SelectTrigger>
															<SelectValue />
														</SelectTrigger>
														<SelectContent>
															{EVENT_TYPES.map((t) => (
																<SelectItem
																	className="capitalize"
																	key={t}
																	value={t}
																>
																	{t}
																</SelectItem>
															))}
														</SelectContent>
													</Select>
												</div>
												{/* Setup type dropdown - PRD */}
												<div className="space-y-1.5">
													<Label>Setup Type</Label>
													<Select
														onValueChange={(v) =>
															setScheduleForm((p) => ({ ...p, setupType: v }))
														}
														value={scheduleForm.setupType}
													>
														<SelectTrigger>
															<SelectValue />
														</SelectTrigger>
														<SelectContent>
															{SETUP_TYPES.map((t) => (
																<SelectItem
																	className="capitalize"
																	key={t}
																	value={t}
																>
																	{t}
																</SelectItem>
															))}
														</SelectContent>
													</Select>
												</div>
											</div>
											{/* Priority dropdown - PRD */}
											<div className="space-y-1.5">
												<Label>Priority</Label>
												<Select
													onValueChange={(v) =>
														setScheduleForm((p) => ({ ...p, priority: v }))
													}
													value={scheduleForm.priority}
												>
													<SelectTrigger>
														<SelectValue />
													</SelectTrigger>
													<SelectContent>
														{["low", "medium", "high", "urgent"].map((p) => (
															<SelectItem
																className="capitalize"
																key={p}
																value={p}
															>
																{p}
															</SelectItem>
														))}
													</SelectContent>
												</Select>
											</div>
											<div className="grid grid-cols-2 gap-3">
												<div className="space-y-1.5">
													<Label>Scheduled Start</Label>
													<Input
														onChange={(e) =>
															setScheduleForm((p) => ({
																...p,
																scheduledStart: e.target.value,
															}))
														}
														required
														type="datetime-local"
														value={scheduleForm.scheduledStart}
													/>
												</div>
												<div className="space-y-1.5">
													<Label>Scheduled End</Label>
													<Input
														onChange={(e) =>
															setScheduleForm((p) => ({
																...p,
																scheduledEnd: e.target.value,
															}))
														}
														required
														type="datetime-local"
														value={scheduleForm.scheduledEnd}
													/>
												</div>
											</div>
											{/* Services multi-select - PRD */}
											<div className="space-y-1.5">
												<Label>Required Services</Label>
												<div className="flex flex-wrap gap-2">
													{SERVICES.map((s) => (
														<button
															className={`rounded-full border px-3 py-1 font-medium text-xs transition ${scheduleForm.services.includes(s) ? "border-[#1a2f5e] bg-[#1a2f5e] text-white" : "border-black/10 bg-white text-[#555] hover:border-[#1a2f5e]"}`}
															key={s}
															onClick={() => toggleService(s)}
															type="button"
														>
															{s}
														</button>
													))}
												</div>
											</div>
											<div className="space-y-1.5">
												<Label>Notes (optional)</Label>
												<Textarea
													onChange={(e) =>
														setScheduleForm((p) => ({
															...p,
															notes: e.target.value,
														}))
													}
													placeholder="Any additional notes..."
													rows={2}
													value={scheduleForm.notes}
												/>
											</div>
											<Button
												className="w-full bg-[#1a2f5e] text-white"
												disabled={schedLoading}
												type="submit"
											>
												{schedLoading ? (
													<>
														<Loader2 className="mr-2 h-4 w-4 animate-spin" />
														Saving...
													</>
												) : (
													"Save Schedule"
												)}
											</Button>
										</form>
									</DialogContent>
								</Dialog>
							)}
						</CardHeader>
						<CardContent>
							{(booking.schedule?.length ?? 0) === 0 ? (
								<p className="py-4 text-center text-muted-foreground text-sm">
									No schedules added yet.
								</p>
							) : (
								<div className="space-y-3">
									{booking.schedule?.map((s) => (
										<div
											className="rounded-lg border border-black/[0.07] p-4"
											key={s.id}
										>
											<div className="mb-2 flex items-center justify-between">
												<span className="font-semibold text-[#0d1f3c] text-sm capitalize">
													{s.eventType} · {s.setupType}
												</span>
												<Badge
													className={
														s.isConfirmed
															? "bg-green-100 text-green-700"
															: "bg-yellow-100 text-yellow-700"
													}
												>
													{s.isConfirmed ? "Confirmed" : "Pending"}
												</Badge>
											</div>
											<p className="text-muted-foreground text-xs">
												{s.scheduledStart
													? format(
															new Date(s.scheduledStart),
															"dd MMM yyyy, hh:mm a",
														)
													: ""}{" "}
												→{" "}
												{s.scheduledEnd
													? format(new Date(s.scheduledEnd), "hh:mm a")
													: ""}
											</p>
										</div>
									))}
								</div>
							)}
						</CardContent>
					</Card>

					{/* Payment History */}
					{(booking.payments?.length ?? 0) > 0 && (
						<Card className="border-black/[0.07]">
							<CardHeader>
								<CardTitle className="text-[#0d1f3c] text-base">
									Payment History
								</CardTitle>
							</CardHeader>
							<CardContent className="space-y-3">
								{booking.payments?.map((p) => (
									<div
										className="flex items-center justify-between rounded-lg bg-[#f7f8fc] px-4 py-3"
										key={p.id}
									>
										<div>
											<p className="font-semibold text-[#0d1f3c] text-sm">
												{p.paymentRef}
											</p>
											<p className="text-muted-foreground text-xs capitalize">
												{p.paymentType} · {p.method} ·{" "}
												{p.paidAt
													? format(new Date(p.paidAt), "dd MMM yyyy")
													: ""}
											</p>
										</div>
										<p className="font-bold text-[#1a2f5e]">
											₹{Number(p.amount).toLocaleString()}
										</p>
									</div>
								))}
							</CardContent>
						</Card>
					)}
				</div>

				{/* Actions */}
				<div className="space-y-4">
					<Card className="border-black/[0.07]">
						<CardHeader>
							<CardTitle className="text-[#0d1f3c] text-sm">Actions</CardTitle>
						</CardHeader>
						<CardContent className="space-y-3">
							{booking.status === "approved" &&
								booking.paymentStatus !== "fully_paid" && (
									<Button
										asChild
										className="w-full bg-[#c9a84c] font-bold text-[#0d1f3c] hover:bg-[#b8963e]"
									>
										<Link
											href={`/customer/payments/new?bookingId=${booking.id}`}
										>
											<CreditCard className="mr-2 h-4 w-4" />
											Make Payment
										</Link>
									</Button>
								)}
							<Button
								asChild
								className="w-full border-[#1a2f5e]/20 text-[#1a2f5e]"
								variant="outline"
							>
								<Link href={`/customer/messages?bookingId=${booking.id}`}>
									<MessageSquare className="mr-2 h-4 w-4" />
									Message Manager
								</Link>
							</Button>
							{["pending", "approved"].includes(booking.status) && (
								<AlertDialog>
									<AlertDialogTrigger asChild>
										<Button className="w-full" variant="destructive">
											Cancel Booking
										</Button>
									</AlertDialogTrigger>
									<AlertDialogContent>
										<AlertDialogHeader>
											<AlertDialogTitle>Cancel Booking?</AlertDialogTitle>
											<AlertDialogDescription>
												This will cancel booking {booking.bookingRef}. This
												action cannot be undone.
											</AlertDialogDescription>
										</AlertDialogHeader>
										<AlertDialogFooter>
											<AlertDialogCancel>Keep Booking</AlertDialogCancel>
											<AlertDialogAction
												className="bg-red-600 text-white"
												onClick={() => cancelBooking.mutate({ id: booking.id })}
											>
												Yes, Cancel
											</AlertDialogAction>
										</AlertDialogFooter>
									</AlertDialogContent>
								</AlertDialog>
							)}
						</CardContent>
					</Card>

					{/* Download booking confirmation - PRD */}
					{booking.status === "approved" && (
						<Card className="border-green-200 bg-green-50">
							<CardContent className="p-4">
								<div className="mb-2 flex items-center gap-2">
									<CheckCircle2 className="h-5 w-5 text-green-600" />
									<p className="font-bold text-green-700 text-sm">
										Booking Confirmed
									</p>
								</div>
								<p className="mb-3 text-green-600 text-xs">
									Your booking has been approved by the hall manager.
								</p>
								<Button
									asChild
									className="w-full border-green-300 text-green-700"
									size="sm"
									variant="outline"
								>
									<Link href={`/customer/bookings/${booking.id}/confirmation`}>
										Download Confirmation
									</Link>
								</Button>
							</CardContent>
						</Card>
					)}
				</div>
			</div>
		</div>
	);
}
