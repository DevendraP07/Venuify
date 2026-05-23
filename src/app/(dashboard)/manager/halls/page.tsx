"use client";

import {
	Building2,
	Clock,
	Download,
	Edit,
	MapPin,
	Plus,
	Trash2,
	Users,
} from "lucide-react";
import Link from "next/link";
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

const HALL_TYPE_COLORS: Record<string, string> = {
	small: "bg-blue-100 text-blue-700",
	medium: "bg-green-100 text-green-700",
	large: "bg-amber-100 text-amber-700",
	luxury: "bg-purple-100 text-purple-700",
};

export default function ManagerHallsPage() {
	const utils = api.useUtils();
	const { data: halls, isLoading } = api.hall.myHalls.useQuery();
	const deleteHall = api.hall.delete.useMutation({
		onSuccess: () => {
			toast.success("Hall removed");
			void utils.hall.myHalls.invalidate();
		},
		onError: (e) => toast.error(e.message),
	});

	// PRD: Download hall listing report
	const downloadReport = () => {
		if (!halls) return;
		const csv = [
			"Hall Name,Type,Capacity,Price/Hour,Location,Status",
			...halls.map(
				(h) =>
					`"${h.name}","${h.hallType}",${h.capacity},${h.pricePerHour},"${h.location}","${h.isAvailable ? "Available" : "Unavailable"}"`,
			),
		].join("\n");
		const blob = new Blob([csv], { type: "text/csv" });
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = "halls-report.csv";
		a.click();
		URL.revokeObjectURL(url);
		toast.success("Report downloaded!");
	};

	return (
		<div className="space-y-6 p-6">
			<div className="flex flex-wrap items-center justify-between gap-3">
				<div>
					<h1 className="font-bold text-2xl text-[#0d1f3c]">My Halls</h1>
					<p className="mt-1 text-muted-foreground text-sm">
						Manage your event halls and availability
					</p>
				</div>
				<div className="flex gap-2">
					<Button
						className="border-[#1a2f5e]/20 text-[#1a2f5e]"
						onClick={downloadReport}
						size="sm"
						variant="outline"
					>
						<Download className="mr-2 h-4 w-4" />
						Download Report
					</Button>
					<Button
						asChild
						className="bg-[#1a2f5e] text-white hover:bg-[#243d7a]"
					>
						<Link href="/manager/halls/new">
							<Plus className="mr-2 h-4 w-4" />
							Add Hall
						</Link>
					</Button>
				</div>
			</div>

			{isLoading ? (
				<div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
					{[1, 2, 3].map((i) => (
						<Skeleton className="h-64 rounded-xl" key={i} />
					))}
				</div>
			) : halls?.length === 0 ? (
				<div className="py-20 text-center">
					<Building2 className="mx-auto mb-3 h-12 w-12 text-muted-foreground" />
					<p className="text-muted-foreground">No halls added yet.</p>
					<Button asChild className="mt-4 bg-[#1a2f5e] text-white">
						<Link href="/manager/halls/new">Add Your First Hall</Link>
					</Button>
				</div>
			) : (
				<div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
					{halls?.map((hall) => {
						const images = (() => {
							try {
								return JSON.parse(hall.images ?? "[]") as string[];
							} catch {
								return [];
							}
						})();
						const totalBookings = hall.bookings?.length ?? 0;
						return (
							<Card
								className="overflow-hidden border-black/[0.07] transition hover:shadow-lg"
								key={hall.id}
							>
								<div className="relative flex h-40 items-center justify-center bg-gradient-to-br from-[#1a2f5e] to-[#243d7a]">
									{images[0] ? (
										<img
											alt={hall.name}
											className="h-full w-full object-cover"
											src={images[0]}
										/>
									) : (
										<span className="text-5xl">🏛️</span>
									)}
									<Badge
										className={`absolute top-3 right-3 ${HALL_TYPE_COLORS[hall.hallType] ?? ""}`}
									>
										{hall.hallType}
									</Badge>
									<Badge
										className={`absolute top-3 left-3 ${hall.isAvailable ? "bg-green-500 text-white" : "bg-red-500 text-white"}`}
									>
										{hall.isAvailable ? "Available" : "Unavailable"}
									</Badge>
								</div>
								<CardContent className="p-4">
									<h3 className="mb-1 font-bold text-[#0d1f3c]">{hall.name}</h3>
									<div className="mb-2 flex items-center gap-1 text-muted-foreground text-xs">
										<MapPin className="h-3 w-3" />
										{hall.location}
									</div>
									<div className="mb-3 flex items-center gap-4 text-muted-foreground text-xs">
										<span className="flex items-center gap-1">
											<Users className="h-3 w-3" />
											{hall.capacity} guests
										</span>
										<span className="flex items-center gap-1">
											<Clock className="h-3 w-3" />₹
											{Number(hall.pricePerHour).toLocaleString()}/hr
										</span>
									</div>
									<p className="mb-3 text-muted-foreground text-xs">
										{totalBookings} total bookings
									</p>
									<div className="flex gap-2">
										<Button
											asChild
											className="flex-1 border-[#1a2f5e]/20 text-[#1a2f5e]"
											size="sm"
											variant="outline"
										>
											<Link href={`/manager/halls/${hall.id}`}>
												<Edit className="mr-1.5 h-3 w-3" />
												Edit
											</Link>
										</Button>
										<AlertDialog>
											<AlertDialogTrigger asChild>
												<Button
													className="border-red-200 text-red-500 hover:bg-red-50"
													size="sm"
													variant="outline"
												>
													<Trash2 className="h-3.5 w-3.5" />
												</Button>
											</AlertDialogTrigger>
											<AlertDialogContent>
												<AlertDialogHeader>
													<AlertDialogTitle>Remove Hall?</AlertDialogTitle>
													<AlertDialogDescription>
														This will remove &quot;{hall.name}&quot;. Existing
														bookings will not be affected.
													</AlertDialogDescription>
												</AlertDialogHeader>
												<AlertDialogFooter>
													<AlertDialogCancel>Cancel</AlertDialogCancel>
													<AlertDialogAction
														className="bg-red-600 text-white"
														onClick={() => deleteHall.mutate({ id: hall.id })}
													>
														Remove
													</AlertDialogAction>
												</AlertDialogFooter>
											</AlertDialogContent>
										</AlertDialog>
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
