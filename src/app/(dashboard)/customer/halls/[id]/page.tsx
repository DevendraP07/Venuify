"use client";

import {
	CheckCircle,
	Clock,
	Loader2,
	Mail,
	MapPin,
	Phone,
	Users,
} from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/trpc/react";

const EVENT_TYPES = [
	"wedding",
	"birthday",
	"conference",
	"meeting",
	"concert",
	"exhibition",
	"other",
];

export default function HallDetailPage() {
	const params = useParams();
	const router = useRouter();
	const hallId = params.id as string;

	const [booking, setBooking] = useState({
		eventType: "wedding",
		eventName: "",
		guestCount: "",
		startDate: "",
		endDate: "",
		specialRequests: "",
	});
	const [bookingLoading, setBookingLoading] = useState(false);

	const { data: hall, isLoading } = api.hall.getById.useQuery({ id: hallId });
	const createBooking = api.booking.create.useMutation();

	const handleBook = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!booking.startDate || !booking.endDate) {
			toast.error("Select start and end date");
			return;
		}
		const start = new Date(booking.startDate);
		const end = new Date(booking.endDate);
		if (end <= start) {
			toast.error("End date must be after start date");
			return;
		}

		const hours = Math.ceil(
			(end.getTime() - start.getTime()) / (1000 * 60 * 60),
		);
		const totalAmount = (Number(hall?.pricePerHour ?? 0) * hours).toFixed(2);

		setBookingLoading(true);
		try {
			const result = await createBooking.mutateAsync({
				hallId,
				eventType: booking.eventType as
					| "wedding"
					| "birthday"
					| "conference"
					| "meeting"
					| "concert"
					| "exhibition"
					| "other",
				eventName: booking.eventName,
				guestCount: booking.guestCount
					? parseInt(booking.guestCount, 10)
					: undefined,
				startDate: start,
				endDate: end,
				totalAmount,
				specialRequests: booking.specialRequests,
			});

			// FIX: guard result before accessing properties
			if (!result) {
				toast.error("Booking failed, please try again.");
				return;
			}

			toast.success(`Booking ${result.bookingRef} submitted!`);
			router.push(`/customer/bookings/${result.id}`);
		} catch (err: unknown) {
			toast.error(err instanceof Error ? err.message : "Booking failed");
		} finally {
			setBookingLoading(false);
		}
	};

	if (isLoading)
		return (
			<div className="space-y-4 p-6">
				<Skeleton className="h-64 rounded-xl" />
				<Skeleton className="h-40 rounded-xl" />
			</div>
		);

	if (!hall)
		return (
			<div className="p-6 text-center text-muted-foreground">
				Hall not found.
			</div>
		);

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

	const estimatedHours =
		booking.startDate &&
		booking.endDate &&
		new Date(booking.endDate) > new Date(booking.startDate)
			? Math.ceil(
					(new Date(booking.endDate).getTime() -
						new Date(booking.startDate).getTime()) /
						(1000 * 60 * 60),
				)
			: 0;

	return (
		<div className="space-y-6 p-6">
			{/* Header Image */}
			<div className="relative flex h-64 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-[#1a2f5e] to-[#243d7a]">
				{images[0] ? (
					<img
						alt={hall.name}
						className="h-full w-full object-cover"
						src={images[0]}
					/>
				) : (
					<span className="text-8xl">🏛️</span>
				)}
				<div className="absolute inset-0 bg-black/30" />
				<div className="absolute bottom-4 left-6 text-white">
					<h1 className="font-extrabold text-3xl">{hall.name}</h1>
					<div className="mt-1 flex items-center gap-2 text-sm text-white/80">
						<MapPin className="h-4 w-4" />
						{hall.location}
					</div>
				</div>
				<Badge
					className={`absolute top-4 right-4 ${hall.isAvailable ? "bg-green-500 text-white" : "bg-red-500 text-white"}`}
				>
					{hall.isAvailable ? "Available" : "Unavailable"}
				</Badge>
			</div>

			<div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
				{/* Hall Details */}
				<div className="space-y-5 lg:col-span-2">
					<Card className="border-black/[0.07]">
						<CardHeader>
							<CardTitle className="text-[#0d1f3c]">Hall Details</CardTitle>
						</CardHeader>
						<CardContent className="space-y-4">
							<div className="grid grid-cols-3 gap-4">
								<div className="rounded-xl bg-blue-50 p-4 text-center">
									<Users className="mx-auto mb-1 h-5 w-5 text-[#1a2f5e]" />
									<p className="text-muted-foreground text-xs">Capacity</p>
									<p className="font-bold text-[#0d1f3c]">{hall.capacity}</p>
								</div>
								<div className="rounded-xl bg-amber-50 p-4 text-center">
									<Clock className="mx-auto mb-1 h-5 w-5 text-[#c9a84c]" />
									<p className="text-muted-foreground text-xs">Per Hour</p>
									<p className="font-bold text-[#0d1f3c]">
										₹{Number(hall.pricePerHour).toLocaleString()}
									</p>
								</div>
								<div className="rounded-xl bg-purple-50 p-4 text-center">
									<span className="text-xl">🏛️</span>
									<p className="mt-1 text-muted-foreground text-xs">Type</p>
									<p className="font-bold text-[#0d1f3c] capitalize">
										{hall.hallType}
									</p>
								</div>
							</div>
							{hall.description && (
								<p className="text-muted-foreground text-sm leading-relaxed">
									{hall.description}
								</p>
							)}
							{facilities.length > 0 && (
								<div>
									<p className="mb-2 font-semibold text-[#0d1f3c] text-sm">
										Facilities
									</p>
									<div className="flex flex-wrap gap-2">
										{facilities.map((f) => (
											<span
												className="flex items-center gap-1 rounded-full bg-[#f0f2f8] px-3 py-1 text-[#555] text-xs"
												key={f}
											>
												<CheckCircle className="h-3 w-3 text-green-500" />
												{f}
											</span>
										))}
									</div>
								</div>
							)}
						</CardContent>
					</Card>

					{/* Manager Contact */}
					<Card className="border-black/[0.07]">
						<CardHeader>
							<CardTitle className="text-[#0d1f3c] text-sm">
								Managed by
							</CardTitle>
						</CardHeader>
						<CardContent>
							<div className="flex items-center gap-3">
								<div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1a2f5e] font-bold text-white">
									{hall.manager?.name?.charAt(0) ?? "M"}
								</div>
								<div>
									<p className="font-semibold text-[#0d1f3c]">
										{hall.manager?.name}
									</p>
									<p className="flex items-center gap-1 text-muted-foreground text-xs">
										<Mail className="h-3 w-3" />
										{hall.manager?.email}
									</p>
									{hall.manager?.phone && (
										<p className="flex items-center gap-1 text-muted-foreground text-xs">
											<Phone className="h-3 w-3" />
											{hall.manager.phone}
										</p>
									)}
								</div>
							</div>
						</CardContent>
					</Card>
				</div>

				{/* Booking Form */}
				<div>
					<Card className="sticky top-6 border-[#1a2f5e]/20">
						<CardHeader className="rounded-t-xl bg-[#1a2f5e]">
							<CardTitle className="text-base text-white">
								Book This Hall
							</CardTitle>
						</CardHeader>
						<CardContent className="pt-5">
							<form className="space-y-4" onSubmit={handleBook}>
								<div className="space-y-1.5">
									<Label>Event Type</Label>
									<Select
										onValueChange={(v) =>
											setBooking((p) => ({ ...p, eventType: v }))
										}
										value={booking.eventType}
									>
										<SelectTrigger>
											<SelectValue />
										</SelectTrigger>
										<SelectContent>
											{EVENT_TYPES.map((t) => (
												<SelectItem className="capitalize" key={t} value={t}>
													{t.charAt(0).toUpperCase() + t.slice(1)}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
								</div>
								<div className="space-y-1.5">
									<Label>Event Name (optional)</Label>
									<Input
										onChange={(e) =>
											setBooking((p) => ({ ...p, eventName: e.target.value }))
										}
										placeholder="e.g. Sharma Wedding"
										value={booking.eventName}
									/>
								</div>
								<div className="space-y-1.5">
									<Label>Expected Guests</Label>
									<Input
										max={hall.capacity}
										min={1}
										onChange={(e) =>
											setBooking((p) => ({ ...p, guestCount: e.target.value }))
										}
										placeholder="Number of guests"
										type="number"
										value={booking.guestCount}
									/>
								</div>
								<div className="space-y-1.5">
									<Label>Start Date & Time</Label>
									<Input
										onChange={(e) =>
											setBooking((p) => ({ ...p, startDate: e.target.value }))
										}
										required
										type="datetime-local"
										value={booking.startDate}
									/>
								</div>
								<div className="space-y-1.5">
									<Label>End Date & Time</Label>
									<Input
										onChange={(e) =>
											setBooking((p) => ({ ...p, endDate: e.target.value }))
										}
										required
										type="datetime-local"
										value={booking.endDate}
									/>
								</div>
								<div className="space-y-1.5">
									<Label>Special Requests (optional)</Label>
									<Textarea
										onChange={(e) =>
											setBooking((p) => ({
												...p,
												specialRequests: e.target.value,
											}))
										}
										placeholder="Any special arrangements..."
										rows={2}
										value={booking.specialRequests}
									/>
								</div>

								{estimatedHours > 0 && (
									<div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3">
										<p className="font-medium text-amber-700 text-xs">
											Estimated Cost
										</p>
										<p className="font-extrabold text-[#c9a84c] text-lg">
											₹
											{(
												Number(hall.pricePerHour) * estimatedHours
											).toLocaleString()}
										</p>
									</div>
								)}

								<Button
									className="w-full bg-[#1a2f5e] text-white hover:bg-[#243d7a]"
									disabled={bookingLoading || !hall.isAvailable}
									type="submit"
								>
									{bookingLoading ? (
										<>
											<Loader2 className="mr-2 h-4 w-4 animate-spin" />
											Booking...
										</>
									) : (
										"Request Booking"
									)}
								</Button>
							</form>
						</CardContent>
					</Card>
				</div>
			</div>
		</div>
	);
}
