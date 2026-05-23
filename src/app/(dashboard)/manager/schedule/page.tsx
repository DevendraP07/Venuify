"use client";

import { format } from "date-fns";
import { CalendarCheck, CheckCircle, Clock, Download } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/trpc/react";

const PRIORITY_COLORS: Record<string, string> = {
	low: "bg-gray-100 text-gray-600",
	medium: "bg-blue-100 text-blue-700",
	high: "bg-orange-100 text-orange-700",
	urgent: "bg-red-100 text-red-700",
};

export default function ManagerSchedulePage() {
	const utils = api.useUtils();
	const { data: schedules, isLoading } =
		api.schedule.managerSchedules.useQuery();
	const confirmSchedule = api.schedule.confirm.useMutation({
		onSuccess: () => {
			toast.success("Schedule confirmed!");
			void utils.schedule.managerSchedules.invalidate();
		},
		onError: (e) => toast.error(e.message),
	});

	// PRD: Download event schedule report
	const downloadReport = () => {
		if (!schedules) return;
		const csv = [
			"Event Type,Setup Type,Priority,Start,End,Hall,Customer,Confirmed",
			...schedules.map(
				(s) =>
					`"${s.eventType}","${s.setupType}","${s.priority}","${s.scheduledStart ? format(new Date(s.scheduledStart), "dd/MM/yyyy HH:mm") : ""}","${s.scheduledEnd ? format(new Date(s.scheduledEnd), "HH:mm") : ""}","${s.booking?.hall?.name}","${s.booking?.customer?.name}","${s.isConfirmed}"`,
			),
		].join("\n");
		const blob = new Blob([csv], { type: "text/csv" });
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = "event-schedule-report.csv";
		a.click();
		URL.revokeObjectURL(url);
		toast.success("Report downloaded!");
	};

	return (
		<div className="space-y-6 p-6">
			<div className="flex flex-wrap items-center justify-between gap-3">
				<div>
					<h1 className="font-bold text-2xl text-[#0d1f3c]">Event Schedule</h1>
					<p className="mt-1 text-muted-foreground text-sm">
						View and confirm all event schedules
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

			{isLoading ? (
				<div className="space-y-3">
					{[1, 2, 3].map((i) => (
						<Skeleton className="h-32 rounded-xl" key={i} />
					))}
				</div>
			) : schedules?.length === 0 ? (
				<div className="py-20 text-center">
					<CalendarCheck className="mx-auto mb-3 h-12 w-12 text-muted-foreground" />
					<p className="text-muted-foreground text-sm">
						No event schedules yet.
					</p>
				</div>
			) : (
				<div className="space-y-4">
					{schedules?.map((s) => (
						<Card
							className="border-black/[0.07] transition hover:shadow-md"
							key={s.id}
						>
							<CardContent className="p-5">
								<div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
									<div className="space-y-1.5">
										<div className="flex flex-wrap items-center gap-2">
											<p className="font-bold text-[#0d1f3c] capitalize">
												{s.eventType}
											</p>
											<Badge
												className={PRIORITY_COLORS[s.priority] ?? ""}
												variant="outline"
											>
												{s.priority}
											</Badge>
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
										<p className="font-medium text-[#1a2f5e] text-sm">
											{s.booking?.hall?.name}
										</p>
										<p className="text-[#0d1f3c] text-sm">
											Customer: {s.booking?.customer?.name}
										</p>
										<div className="flex items-center gap-1 text-muted-foreground text-xs">
											<Clock className="h-3 w-3" />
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
										</div>
										<p className="text-muted-foreground text-xs capitalize">
											Setup: {s.setupType}
										</p>
									</div>
									<div className="flex gap-2">
										{!s.isConfirmed && (
											<Button
												className="bg-green-600 text-white hover:bg-green-700"
												disabled={confirmSchedule.isPending}
												onClick={() => confirmSchedule.mutate({ id: s.id })}
												size="sm"
											>
												<CheckCircle className="mr-1.5 h-3.5 w-3.5" />
												Confirm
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
