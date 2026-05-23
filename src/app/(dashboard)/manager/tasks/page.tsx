"use client";

import { format } from "date-fns";
import { CheckSquare, Clock, Download, Trash2, User } from "lucide-react";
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

export default function ManagerTasksPage() {
	const [statusFilter, setStatusFilter] = useState("all");
	const utils = api.useUtils();

	const { data: tasks, isLoading } = api.task.managerTasks.useQuery(
		statusFilter !== "all"
			? { status: statusFilter as "pending" | "in_progress" | "completed" }
			: undefined,
	);

	const deleteTask = api.task.delete.useMutation({
		onSuccess: () => {
			toast.success("Task deleted");
			void utils.task.managerTasks.invalidate();
		},
		onError: (e) => toast.error(e.message),
	});

	// PRD: Download event schedule report
	const downloadReport = () => {
		if (!tasks) return;
		const csv = [
			"Title,Assigned To,Booking,Setup Type,Priority,Status,Due Date",
			...tasks.map(
				(t) =>
					`"${t.title}","${t.assignedTo?.name}","${t.booking?.hall?.name}","${t.setupType}","${t.priority}","${t.status}","${t.dueDate ? format(new Date(t.dueDate), "dd/MM/yyyy") : "—"}"`,
			),
		].join("\n");
		const blob = new Blob([csv], { type: "text/csv" });
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = "tasks-report.csv";
		a.click();
		URL.revokeObjectURL(url);
		toast.success("Report downloaded!");
	};

	return (
		<div className="space-y-6 p-6">
			<div className="flex flex-wrap items-center justify-between gap-3">
				<div>
					<h1 className="font-bold text-2xl text-[#0d1f3c]">
						Staff Task Management
					</h1>
					<p className="mt-1 text-muted-foreground text-sm">
						Assign and track tasks for event preparation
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

			{/* Status filter - PRD: Pending/In Progress/Completed */}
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
						<Skeleton className="h-28 rounded-xl" key={i} />
					))}
				</div>
			) : tasks?.length === 0 ? (
				<div className="py-20 text-center">
					<CheckSquare className="mx-auto mb-3 h-12 w-12 text-muted-foreground" />
					<p className="text-muted-foreground text-sm">No tasks found.</p>
					<p className="mt-1 text-muted-foreground text-xs">
						Assign tasks from a booking detail page.
					</p>
				</div>
			) : (
				<div className="space-y-3">
					{tasks?.map((t) => (
						<Card
							className="border-black/[0.07] transition hover:shadow-md"
							key={t.id}
						>
							<CardContent className="p-5">
								<div className="flex items-start justify-between gap-3">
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
											<span className="flex items-center gap-1">
												<User className="h-3 w-3" />
												Assigned to:{" "}
												<span className="font-medium text-[#0d1f3c]">
													{t.assignedTo?.name}
												</span>
											</span>
											<span>
												Hall:{" "}
												<span className="font-medium text-[#0d1f3c]">
													{t.booking?.hall?.name}
												</span>
											</span>
											<span className="capitalize">Setup: {t.setupType}</span>
											{t.dueDate && (
												<span className="flex items-center gap-1">
													<Clock className="h-3 w-3" />
													Due: {format(new Date(t.dueDate), "dd MMM yyyy")}
												</span>
											)}
										</div>
									</div>
									<AlertDialog>
										<AlertDialogTrigger asChild>
											<Button
												className="shrink-0 text-muted-foreground hover:text-red-500"
												size="icon"
												variant="ghost"
											>
												<Trash2 className="h-4 w-4" />
											</Button>
										</AlertDialogTrigger>
										<AlertDialogContent>
											<AlertDialogHeader>
												<AlertDialogTitle>Delete Task?</AlertDialogTitle>
												<AlertDialogDescription>
													This will permanently delete &quot;{t.title}&quot;.
												</AlertDialogDescription>
											</AlertDialogHeader>
											<AlertDialogFooter>
												<AlertDialogCancel>Cancel</AlertDialogCancel>
												<AlertDialogAction
													className="bg-red-600 text-white"
													onClick={() => deleteTask.mutate({ id: t.id })}
												>
													Delete
												</AlertDialogAction>
											</AlertDialogFooter>
										</AlertDialogContent>
									</AlertDialog>
								</div>
							</CardContent>
						</Card>
					))}
				</div>
			)}
		</div>
	);
}
