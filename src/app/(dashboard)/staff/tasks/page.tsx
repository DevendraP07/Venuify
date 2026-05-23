"use client";

import { format } from "date-fns";
import { CheckSquare, Clock, User } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/trpc/react";

const STATUS_COLORS: Record<string, string> = {
	pending: "bg-yellow-100 text-yellow-700",
	in_progress: "bg-blue-100 text-blue-700",
	completed: "bg-green-100 text-green-700",
};
const PRIORITY_COLORS: Record<string, string> = {
	low: "bg-gray-100 text-gray-600",
	medium: "bg-blue-100 text-blue-700",
	high: "bg-orange-100 text-orange-700",
	urgent: "bg-red-100 text-red-700",
};

export default function StaffTasksPage() {
	// PRD: Filter - Pending/In Progress/Completed
	const [statusFilter, setStatusFilter] = useState("all");
	const utils = api.useUtils();

	const { data: tasks, isLoading } = api.task.myTasks.useQuery(
		statusFilter !== "all"
			? { status: statusFilter as "pending" | "in_progress" | "completed" }
			: undefined,
	);

	const updateStatus = api.task.updateStatus.useMutation({
		onSuccess: (_, vars) => {
			toast.success(`Task marked as ${vars.status.replace("_", " ")}`);
			void utils.task.myTasks.invalidate();
		},
		onError: (e) => toast.error(e.message),
	});

	return (
		<div className="space-y-6 p-6">
			<div>
				<h1 className="font-bold text-2xl text-[#0d1f3c]">My Tasks</h1>
				<p className="mt-1 text-muted-foreground text-sm">
					View and update your assigned event tasks
				</p>
			</div>

			{/* Status filter - PRD requirement */}
			<div className="flex flex-wrap gap-2">
				{["all", "pending", "in_progress", "completed"].map((s) => (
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
						{s === "all"
							? "All"
							: s.replace("_", " ").replace(/\b\w/g, (c) => c.toUpperCase())}
					</Button>
				))}
			</div>

			{isLoading ? (
				<div className="space-y-3">
					{[1, 2, 3, 4].map((i) => (
						<Skeleton className="h-32 rounded-xl" key={i} />
					))}
				</div>
			) : tasks?.length === 0 ? (
				<div className="py-20 text-center">
					<CheckSquare className="mx-auto mb-3 h-12 w-12 text-muted-foreground" />
					<p className="text-muted-foreground text-sm">No tasks found.</p>
				</div>
			) : (
				<div className="space-y-4">
					{tasks?.map((t) => (
						<Card className="border-black/[0.07]" key={t.id}>
							<CardContent className="p-5">
								<div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
									<div className="flex-1 space-y-1.5">
										<div className="flex flex-wrap items-center gap-2">
											<p className="font-bold text-[#0d1f3c]">{t.title}</p>
											<Badge className={STATUS_COLORS[t.status] ?? ""}>
												{t.status.replace("_", " ")}
											</Badge>
											<Badge
												className={PRIORITY_COLORS[t.priority] ?? ""}
												variant="outline"
											>
												{t.priority}
											</Badge>
										</div>
										{t.description && (
											<p className="text-muted-foreground text-sm">
												{t.description}
											</p>
										)}
										<div className="flex flex-wrap gap-4 text-muted-foreground text-xs">
											<span>
												Hall:{" "}
												<span className="font-medium text-[#0d1f3c]">
													{t.booking?.hall?.name}
												</span>
											</span>
											<span>
												Customer:{" "}
												<span className="font-medium text-[#0d1f3c]">
													{t.booking?.customer?.name}
												</span>
											</span>
											<span className="capitalize">Setup: {t.setupType}</span>
											{t.dueDate && (
												<span className="flex items-center gap-1">
													<Clock className="h-3 w-3" />
													Due:{" "}
													{format(new Date(t.dueDate), "dd MMM yyyy, hh:mm a")}
												</span>
											)}
											<span className="flex items-center gap-1">
												<User className="h-3 w-3" />
												Assigned by: {t.assignedBy?.name}
											</span>
										</div>
										{t.completedAt && (
											<p className="text-green-600 text-xs">
												✓ Completed{" "}
												{format(
													new Date(t.completedAt),
													"dd MMM yyyy, hh:mm a",
												)}
											</p>
										)}
									</div>

									{/* PRD: Update task status */}
									{t.status !== "completed" && (
										<div className="flex shrink-0 gap-2">
											{t.status === "pending" && (
												<Button
													className="bg-blue-600 text-white hover:bg-blue-700"
													disabled={updateStatus.isPending}
													onClick={() =>
														updateStatus.mutate({
															id: t.id,
															status: "in_progress",
														})
													}
													size="sm"
												>
													Start Task
												</Button>
											)}
											{t.status === "in_progress" && (
												<Button
													className="bg-green-600 text-white hover:bg-green-700"
													disabled={updateStatus.isPending}
													onClick={() =>
														updateStatus.mutate({
															id: t.id,
															status: "completed",
														})
													}
													size="sm"
												>
													Mark Complete
												</Button>
											)}
										</div>
									)}
									{t.status === "completed" && (
										<Badge className="shrink-0 bg-green-100 text-green-700">
											✓ Done
										</Badge>
									)}
								</div>
							</CardContent>
						</Card>
					))}
				</div>
			)}
		</div>
	);
}
