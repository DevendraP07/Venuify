"use client";

import { format } from "date-fns";
import {
	ArrowRight,
	Bell,
	CheckCircle2,
	CheckSquare,
	Clock,
} from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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

export default function StaffDashboard() {
	const { data: tasks, isLoading } = api.task.myTasks.useQuery();
	const { data: notifications } = api.notification.list.useQuery({
		unreadOnly: true,
	});

	const pending = tasks?.filter((t) => t.status === "pending").length ?? 0;
	const inProgress =
		tasks?.filter((t) => t.status === "in_progress").length ?? 0;
	const completed = tasks?.filter((t) => t.status === "completed").length ?? 0;

	return (
		<div className="space-y-6 p-6">
			<div>
				<h1 className="font-bold text-2xl text-[#0d1f3c]">Staff Dashboard</h1>
				<p className="mt-1 text-muted-foreground text-sm">
					Your assigned tasks and event activities
				</p>
			</div>

			<div className="grid grid-cols-3 gap-4">
				{[
					{
						label: "Pending Tasks",
						value: pending,
						color: "text-amber-700",
						bg: "bg-amber-50",
						icon: Clock,
					},
					{
						label: "In Progress",
						value: inProgress,
						color: "text-blue-700",
						bg: "bg-blue-50",
						icon: CheckSquare,
					},
					{
						label: "Completed",
						value: completed,
						color: "text-green-700",
						bg: "bg-green-50",
						icon: CheckCircle2,
					},
				].map((s) => {
					const Icon = s.icon;
					return (
						<Card className="border-black/[0.07]" key={s.label}>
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
					);
				})}
			</div>

			<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
				<Button
					asChild
					className="h-11 bg-[#1a2f5e] text-white hover:bg-[#243d7a]"
				>
					<Link href="/staff/tasks">
						<CheckSquare className="mr-2 h-4 w-4" />
						View My Tasks
					</Link>
				</Button>
				<Button
					asChild
					className="h-11 border-[#1a2f5e]/20 text-[#1a2f5e]"
					variant="outline"
				>
					<Link href="/staff/notifications">
						<Bell className="mr-2 h-4 w-4" />
						Notifications{" "}
						{(notifications?.length ?? 0) > 0
							? `(${notifications?.length})`
							: ""}
					</Link>
				</Button>
			</div>

			<Card className="border-black/[0.07]">
				<CardHeader className="flex flex-row items-center justify-between pb-3">
					<CardTitle className="font-bold text-[#0d1f3c] text-base">
						My Assigned Tasks
					</CardTitle>
					<Button asChild className="text-[#1a2f5e]" size="sm" variant="ghost">
						<Link href="/staff/tasks">
							View all <ArrowRight className="ml-1 h-3 w-3" />
						</Link>
					</Button>
				</CardHeader>
				<CardContent>
					{isLoading ? (
						<Skeleton className="h-32 rounded-lg" />
					) : tasks?.length === 0 ? (
						<p className="py-4 text-center text-muted-foreground text-sm">
							No tasks assigned yet.
						</p>
					) : (
						<div className="space-y-3">
							{tasks?.slice(0, 5).map((t) => (
								<Link
									className="flex items-start justify-between rounded-lg border border-black/[0.06] bg-[#f7f8fc] px-4 py-3 transition hover:bg-[#eef0f8]"
									href="/staff/tasks"
									key={t.id}
								>
									<div className="space-y-0.5">
										<p className="font-semibold text-[#0d1f3c] text-sm">
											{t.title}
										</p>
										<p className="text-muted-foreground text-xs">
											{t.booking?.hall?.name}
										</p>
										{t.dueDate && (
											<p className="flex items-center gap-1 text-muted-foreground text-xs">
												<Clock className="h-3 w-3" />
												Due: {format(new Date(t.dueDate), "dd MMM yyyy")}
											</p>
										)}
									</div>
									<div className="flex flex-col items-end gap-1">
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
								</Link>
							))}
						</div>
					)}
				</CardContent>
			</Card>
		</div>
	);
}
