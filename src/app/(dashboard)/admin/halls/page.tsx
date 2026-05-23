"use client";

import { format } from "date-fns";
import { Building2, Clock, MapPin, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/trpc/react";

const HALL_TYPE_COLORS: Record<string, string> = {
	small: "bg-blue-100 text-blue-700",
	medium: "bg-green-100 text-green-700",
	large: "bg-amber-100 text-amber-700",
	luxury: "bg-purple-100 text-purple-700",
};

export default function AdminHallsPage() {
	const { data: halls, isLoading } = api.admin.allHalls.useQuery();

	return (
		<div className="space-y-6 p-6">
			<div>
				<h1 className="font-bold text-2xl text-[#0d1f3c]">All Event Halls</h1>
				<p className="mt-1 text-muted-foreground text-sm">
					Platform-wide hall overview
				</p>
			</div>

			{isLoading ? (
				<div className="space-y-3">
					{[1, 2, 3, 4].map((i) => (
						<Skeleton className="h-24 rounded-xl" key={i} />
					))}
				</div>
			) : halls?.length === 0 ? (
				<div className="py-20 text-center">
					<Building2 className="mx-auto mb-3 h-12 w-12 text-muted-foreground" />
					<p className="text-muted-foreground">No halls registered yet.</p>
				</div>
			) : (
				<div className="space-y-3">
					{halls?.map((h) => (
						<Card className="border-black/[0.07]" key={h.id}>
							<CardContent className="p-5">
								<div className="flex flex-wrap items-center justify-between gap-3">
									<div className="space-y-1">
										<div className="flex flex-wrap items-center gap-2">
											<p className="font-bold text-[#0d1f3c]">{h.name}</p>
											<Badge className={HALL_TYPE_COLORS[h.hallType] ?? ""}>
												{h.hallType}
											</Badge>
											<Badge
												className={
													h.isAvailable
														? "bg-green-100 text-green-700"
														: "bg-red-100 text-red-700"
												}
											>
												{h.isAvailable ? "Available" : "Unavailable"}
											</Badge>
										</div>
										<div className="flex items-center gap-1 text-muted-foreground text-xs">
											<MapPin className="h-3 w-3" />
											{h.location}
										</div>
										<div className="flex gap-4 text-muted-foreground text-xs">
											<span className="flex items-center gap-1">
												<Users className="h-3 w-3" />
												Capacity: {h.capacity}
											</span>
											<span className="flex items-center gap-1">
												<Clock className="h-3 w-3" />₹
												{Number(h.pricePerHour).toLocaleString()}/hr
											</span>
											<span>
												Manager:{" "}
												<span className="font-medium text-[#0d1f3c]">
													{h.manager?.name}
												</span>
											</span>
										</div>
										<p className="text-muted-foreground text-xs">
											Added: {format(new Date(h.createdAt), "dd MMM yyyy")}
										</p>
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
