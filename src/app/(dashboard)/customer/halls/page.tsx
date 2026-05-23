"use client";

import { Clock, MapPin, Search, Users } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/trpc/react";

const HALL_TYPE_COLORS: Record<string, string> = {
	small: "bg-blue-100 text-blue-700",
	medium: "bg-green-100 text-green-700",
	large: "bg-amber-100 text-amber-700",
	luxury: "bg-purple-100 text-purple-700",
};

export default function BrowseHallsPage() {
	const [search, setSearch] = useState("");
	const [hallType, setHallType] = useState<string>("all");

	const { data: halls, isLoading } = api.hall.list.useQuery({
		hallType:
			hallType !== "all"
				? (hallType as "small" | "medium" | "large" | "luxury")
				: undefined,
		isAvailable: true,
	});

	const filtered = halls?.filter(
		(h) =>
			search === "" ||
			h.name.toLowerCase().includes(search.toLowerCase()) ||
			h.location.toLowerCase().includes(search.toLowerCase()),
	);

	return (
		<div className="space-y-6 p-6">
			<div>
				<h1 className="font-bold text-2xl text-[#0d1f3c]">
					Browse Event Halls
				</h1>
				<p className="mt-1 text-muted-foreground text-sm">
					Find the perfect venue for your event
				</p>
			</div>

			{/* Filters - PRD: search by location, capacity, type + availability filter */}
			<div className="flex flex-col gap-3 sm:flex-row">
				<div className="relative flex-1">
					<Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
					<Input
						className="pl-9"
						onChange={(e) => setSearch(e.target.value)}
						placeholder="Search by name or location..."
						value={search}
					/>
				</div>
				<Select onValueChange={setHallType} value={hallType}>
					<SelectTrigger className="w-full sm:w-48">
						<SelectValue placeholder="Hall Type" />
					</SelectTrigger>
					<SelectContent>
						<SelectItem value="all">All Types</SelectItem>
						<SelectItem value="small">Small</SelectItem>
						<SelectItem value="medium">Medium</SelectItem>
						<SelectItem value="large">Large</SelectItem>
						<SelectItem value="luxury">Luxury</SelectItem>
					</SelectContent>
				</Select>
			</div>

			{/* Results */}
			{isLoading ? (
				<div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
					{[1, 2, 3, 4, 5, 6].map((i) => (
						<Skeleton className="h-64 rounded-xl" key={i} />
					))}
				</div>
			) : filtered?.length === 0 ? (
				<div className="py-20 text-center">
					<p className="text-muted-foreground">
						No halls found. Try adjusting your filters.
					</p>
				</div>
			) : (
				<div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
					{filtered?.map((hall) => {
						const images = (() => {
							try {
								return JSON.parse(hall.images ?? "[]") as string[];
							} catch {
								return [];
							}
						})();
						const facilities = (() => {
							try {
								return JSON.parse(hall.facilities ?? "[]") as string[];
							} catch {
								return [];
							}
						})();
						return (
							<Card
								className="group overflow-hidden border-black/[0.07] transition hover:shadow-lg"
								key={hall.id}
							>
								{/* Hall Image */}
								<div className="relative flex h-48 items-center justify-center bg-gradient-to-br from-[#1a2f5e] to-[#243d7a]">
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
									{hall.isAvailable && (
										<Badge className="absolute top-3 left-3 bg-green-500 text-white">
											Available
										</Badge>
									)}
								</div>
								<CardContent className="p-4">
									<h3 className="mb-1 font-bold text-[#0d1f3c] text-base transition group-hover:text-[#1a2f5e]">
										{hall.name}
									</h3>
									<div className="mb-2 flex items-center gap-1 text-muted-foreground text-xs">
										<MapPin className="h-3 w-3" />
										{hall.location}
									</div>
									<div className="mb-3 flex items-center gap-4 text-muted-foreground text-xs">
										<span className="flex items-center gap-1">
											<Users className="h-3 w-3" /> Up to {hall.capacity}
										</span>
										<span className="flex items-center gap-1">
											<Clock className="h-3 w-3" /> ₹
											{Number(hall.pricePerHour).toLocaleString()}/hr
										</span>
									</div>
									{facilities.length > 0 && (
										<div className="mb-3 flex flex-wrap gap-1">
											{facilities.slice(0, 3).map((f) => (
												<span
													className="rounded-full bg-[#f0f2f8] px-2 py-0.5 text-[#555] text-[10px]"
													key={f}
												>
													{f}
												</span>
											))}
											{facilities.length > 3 && (
												<span className="rounded-full bg-[#f0f2f8] px-2 py-0.5 text-[#555] text-[10px]">
													+{facilities.length - 3} more
												</span>
											)}
										</div>
									)}
									<Button
										asChild
										className="w-full bg-[#1a2f5e] text-white hover:bg-[#243d7a]"
										size="sm"
									>
										<Link href={`/customer/halls/${hall.id}`}>View & Book</Link>
									</Button>
								</CardContent>
							</Card>
						);
					})}
				</div>
			)}
		</div>
	);
}
