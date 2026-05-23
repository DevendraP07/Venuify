"use client";

import { format } from "date-fns";
import { CalendarCheck, Clock, MapPin, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/trpc/react";

export default function StaffEventsPage() {
	const { data: tasks, isLoading } = api.task.myTasks.useQuery();

	// Get unique bookings from tasks
	const bookings =
		tasks?.reduce(
			(acc, t) => {
				if (t.booking && !acc.find((b) => b.id === t.booking?.id))
					acc.push(t.booking);
				return acc;
			},
			[] as NonNullable<typeof tasks>[0]["booking"][],
		) ?? [];

	return (
		<div className="space-y-6 p-6">
			<div>
				<h1 className="font-bold text-2xl text-[#0d1f3c]">My Events</h1>
				<p className="mt-1 text-muted-foreground text-sm">
					Events you are assigned to coordinate
				</p>
			</div>

			{isLoading ? (
				<div className="space-y-3">
					{[1, 2, 3].map((i) => (
						<Skeleton className="h-40 rounded-xl" key={i} />
					))}
				</div>
			) : bookings.length === 0 ? (
				<div className="py-20 text-center">
					<CalendarCheck className="mx-auto mb-3 h-12 w-12 text-muted-foreground" />
					<p className="text-muted-foreground text-sm">
						No events assigned yet.
					</p>
				</div>
			) : (
				<div className="grid grid-cols-1 gap-5 md:grid-cols-2">
					{bookings.map((b) => {
						if (!b) return null;
						const myTasks = tasks?.filter((t) => t.booking?.id === b.id) ?? [];
						const completed = myTasks.filter(
							(t) => t.status === "completed",
						).length;
						return (
							<Card
								className="border-black/[0.07] transition hover:shadow-md"
								key={b.id}
							>
								<CardHeader className="pb-3">
									<div className="flex items-center justify-between">
										<CardTitle className="text-[#0d1f3c] text-base capitalize">
											{b.eventType} Event
										</CardTitle>
										<Badge className="bg-blue-100 text-blue-700">
											{b.bookingRef}
										</Badge>
									</div>
								</CardHeader>
								<CardContent className="space-y-3">
									<div className="flex items-center gap-1 font-medium text-[#1a2f5e] text-sm">
										<MapPin className="h-4 w-4" />
										{b.hall?.name}
									</div>
									<div className="grid grid-cols-2 gap-2 text-muted-foreground text-xs">
										<span className="flex items-center gap-1">
											<Clock className="h-3 w-3" />
											{b.startDate
												? format(new Date(b.startDate), "dd MMM yyyy")
												: ""}
										</span>
										{b.guestCount && (
											<span className="flex items-center gap-1">
												<Users className="h-3 w-3" />
												{b.guestCount} guests
											</span>
										)}
									</div>
									<div className="rounded-lg bg-[#f7f8fc] px-3 py-2">
										<p className="text-muted-foreground text-xs">
											Task Progress
										</p>
										<div className="mt-1.5 h-2 rounded-full bg-gray-200">
											<div
												className="h-2 rounded-full bg-green-500 transition-all"
												style={{
													width: `${myTasks.length > 0 ? (completed / myTasks.length) * 100 : 0}%`,
												}}
											/>
										</div>
										<p className="mt-1 text-muted-foreground text-xs">
											{completed}/{myTasks.length} tasks completed
										</p>
									</div>
									<div className="space-y-1">
										{myTasks.map((t) => (
											<div
												className="flex items-center justify-between text-xs"
												key={t.id}
											>
												<span className="text-[#0d1f3c]">{t.title}</span>
												<Badge
													className={
														t.status === "completed"
															? "bg-green-100 text-green-700"
															: t.status === "in_progress"
																? "bg-blue-100 text-blue-700"
																: "bg-yellow-100 text-yellow-700"
													}
												>
													{t.status.replace("_", " ")}
												</Badge>
											</div>
										))}
									</div>
								</CardContent>
							</Card>
						);
					})}
				</div>
			)}
		</div>
	);
}
