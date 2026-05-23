"use client";

import { format } from "date-fns";
import { Bell, CheckCheck, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/trpc/react";

const TYPE_COLORS: Record<string, string> = {
	booking: "bg-blue-100 text-blue-700",
	payment: "bg-green-100 text-green-700",
	event: "bg-amber-100 text-amber-700",
	system: "bg-gray-100 text-gray-600",
	message: "bg-purple-100 text-purple-700",
};

const FILTERS = ["All", "Important", "Booking Updates", "Payments", "System"];

export default function CustomerNotificationsPage() {
	// PRD: Notification filter (All / Important / Booking Updates)
	const [filter, setFilter] = useState("All");
	const utils = api.useUtils();

	const { data: notifications, isLoading } = api.notification.list.useQuery(
		filter === "Booking Updates"
			? { type: "booking" }
			: filter === "Payments"
				? { type: "payment" }
				: filter === "System"
					? { type: "system" }
					: filter === "Important"
						? { unreadOnly: true }
						: undefined,
	);

	const markRead = api.notification.markRead.useMutation({
		onSuccess: () => void utils.notification.list.invalidate(),
	});
	const markAll = api.notification.markAllRead.useMutation({
		onSuccess: () => {
			toast.success("All marked as read");
			void utils.notification.list.invalidate();
			void utils.notification.unreadCount.invalidate();
		},
	});
	const deleteNotif = api.notification.delete.useMutation({
		onSuccess: () => void utils.notification.list.invalidate(),
	});

	return (
		<div className="space-y-6 p-6">
			<div className="flex flex-wrap items-center justify-between gap-3">
				<div>
					<h1 className="font-bold text-2xl text-[#0d1f3c]">Notifications</h1>
					<p className="mt-1 text-muted-foreground text-sm">
						Stay updated on your bookings and events
					</p>
				</div>
				<Button
					className="border-[#1a2f5e]/20 text-[#1a2f5e]"
					onClick={() => markAll.mutate()}
					size="sm"
					variant="outline"
				>
					<CheckCheck className="mr-2 h-4 w-4" />
					Mark all read
				</Button>
			</div>

			{/* Filter - PRD: All / Important / Booking Updates */}
			<div className="flex flex-wrap gap-2">
				{FILTERS.map((f) => (
					<Button
						className={
							filter === f
								? "bg-[#1a2f5e] text-white"
								: "border-black/10 text-[#555]"
						}
						key={f}
						onClick={() => setFilter(f)}
						size="sm"
						variant={filter === f ? "default" : "outline"}
					>
						{f}
					</Button>
				))}
			</div>

			{isLoading ? (
				<div className="space-y-3">
					{[1, 2, 3, 4].map((i) => (
						<Skeleton className="h-20 rounded-xl" key={i} />
					))}
				</div>
			) : notifications?.length === 0 ? (
				<div className="py-20 text-center">
					<Bell className="mx-auto mb-3 h-12 w-12 text-muted-foreground" />
					<p className="text-muted-foreground text-sm">
						No notifications found.
					</p>
				</div>
			) : (
				<div className="space-y-2">
					{notifications?.map((n) => (
						<Card
							className={`border-black/[0.07] transition ${!n.isRead ? "border-blue-200/50 bg-blue-50/50" : ""}`}
							key={n.id}
						>
							<CardContent className="p-4">
								<div className="flex items-start gap-3">
									<div
										className={`mt-0.5 h-2 w-2 shrink-0 rounded-full ${!n.isRead ? "bg-[#1a2f5e]" : "bg-transparent"}`}
									/>
									<div className="min-w-0 flex-1">
										<div className="mb-0.5 flex flex-wrap items-center gap-2">
											<p className="font-semibold text-[#0d1f3c] text-sm">
												{n.title}
											</p>
											<Badge
												className={`text-[10px] ${TYPE_COLORS[n.type] ?? ""}`}
											>
												{n.type}
											</Badge>
										</div>
										<p className="text-muted-foreground text-xs">{n.message}</p>
										<p className="mt-1 text-[11px] text-muted-foreground">
											{format(new Date(n.createdAt), "dd MMM yyyy, hh:mm a")}
										</p>
									</div>
									<div className="flex shrink-0 gap-1">
										{!n.isRead && (
											<Button
												className="h-7 w-7 text-muted-foreground hover:text-[#1a2f5e]"
												onClick={() => markRead.mutate({ id: n.id })}
												size="icon"
												variant="ghost"
											>
												<CheckCheck className="h-3.5 w-3.5" />
											</Button>
										)}
										<Button
											className="h-7 w-7 text-muted-foreground hover:text-red-500"
											onClick={() => deleteNotif.mutate({ id: n.id })}
											size="icon"
											variant="ghost"
										>
											<Trash2 className="h-3.5 w-3.5" />
										</Button>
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
