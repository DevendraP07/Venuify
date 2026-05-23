"use client";

import { format } from "date-fns";
import { Activity, Download } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/trpc/react";

const ACTION_COLORS: Record<string, string> = {
	BOOKING_CREATED: "bg-blue-100 text-blue-700",
	BOOKING_APPROVED: "bg-green-100 text-green-700",
	BOOKING_REJECTED: "bg-red-100 text-red-700",
	PAYMENT_CREATED: "bg-amber-100 text-amber-700",
	USER_ROLE_UPDATED: "bg-purple-100 text-purple-700",
	USER_SUSPENDED: "bg-red-100 text-red-700",
	USER_ACTIVATED: "bg-green-100 text-green-700",
	USER_DELETED: "bg-red-100 text-red-700",
	BROADCAST_SENT: "bg-blue-100 text-blue-700",
};

export default function AdminLogsPage() {
	const { data: logs, isLoading } = api.admin.logs.useQuery({ limit: 100 });

	const downloadLogs = () => {
		if (!logs) return;
		const csv = [
			"Action,Actor,Entity,Details,Date",
			...logs.map(
				(l) =>
					`"${l.action}","${l.actor?.name ?? "System"}","${l.entity ?? ""}","${l.details ?? ""}","${format(new Date(l.createdAt), "dd/MM/yyyy HH:mm")}"`,
			),
		].join("\n");
		const blob = new Blob([csv], { type: "text/csv" });
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = "system-logs.csv";
		a.click();
		URL.revokeObjectURL(url);
		toast.success("System logs downloaded!");
	};

	return (
		<div className="space-y-6 p-6">
			<div className="flex flex-wrap items-center justify-between gap-3">
				<div>
					<h1 className="font-bold text-2xl text-[#0d1f3c]">System Logs</h1>
					<p className="mt-1 text-muted-foreground text-sm">
						Audit trail of all admin and user actions
					</p>
				</div>
				<Button
					className="border-[#1a2f5e]/20 text-[#1a2f5e]"
					onClick={downloadLogs}
					size="sm"
					variant="outline"
				>
					<Download className="mr-2 h-4 w-4" />
					Download Logs
				</Button>
			</div>

			{isLoading ? (
				<div className="space-y-2">
					{[1, 2, 3, 4, 5, 6].map((i) => (
						<Skeleton className="h-16 rounded-xl" key={i} />
					))}
				</div>
			) : logs?.length === 0 ? (
				<div className="py-20 text-center">
					<Activity className="mx-auto mb-3 h-12 w-12 text-muted-foreground" />
					<p className="text-muted-foreground">No logs found.</p>
				</div>
			) : (
				<div className="space-y-2">
					{logs?.map((l) => (
						<Card className="border-black/[0.07]" key={l.id}>
							<CardContent className="p-4">
								<div className="flex items-start justify-between gap-3">
									<div className="flex items-start gap-3">
										<div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#f0f2f8]">
											<Activity className="h-4 w-4 text-[#1a2f5e]" />
										</div>
										<div>
											<div className="flex flex-wrap items-center gap-2">
												<Badge
													className={
														ACTION_COLORS[l.action] ??
														"bg-gray-100 text-gray-600"
													}
												>
													{l.action.replace(/_/g, " ")}
												</Badge>
												{l.entity && (
													<span className="text-muted-foreground text-xs capitalize">
														{l.entity}
													</span>
												)}
											</div>
											<p className="mt-0.5 text-muted-foreground text-xs">
												Actor:{" "}
												<span className="font-medium text-[#0d1f3c]">
													{l.actor?.name ?? "System"}
												</span>
												{l.actor?.role && (
													<span className="capitalize">
														{" "}
														({l.actor.role.replace("_", " ")})
													</span>
												)}
											</p>
											{l.details && (
												<p className="mt-0.5 text-muted-foreground text-xs">
													{l.details}
												</p>
											)}
										</div>
									</div>
									<p className="shrink-0 text-muted-foreground text-xs">
										{format(new Date(l.createdAt), "dd MMM yyyy, hh:mm a")}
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
