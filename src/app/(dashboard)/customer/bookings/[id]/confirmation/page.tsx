"use client";

import { format } from "date-fns";
import { CheckCircle2, MapPin, Printer, Users } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/trpc/react";

export default function BookingConfirmationPage() {
	const params = useParams();
	const bookingId = params.id as string;
	const { data: booking, isLoading } = api.booking.getById.useQuery({
		id: bookingId,
	});

	if (isLoading)
		return (
			<div className="p-6">
				<Skeleton className="h-96 rounded-xl" />
			</div>
		);
	if (!booking)
		return (
			<div className="p-6 text-center text-muted-foreground">
				Booking not found.
			</div>
		);

	return (
		<div className="mx-auto max-w-2xl space-y-4 p-6">
			<div className="flex flex-wrap items-center justify-between gap-3">
				<Button
					asChild
					className="text-muted-foreground"
					size="sm"
					variant="ghost"
				>
					<Link href={`/customer/bookings/${bookingId}`}>← Back</Link>
				</Button>
				<Button
					className="border-[#1a2f5e]/20 text-[#1a2f5e]"
					onClick={() => window.print()}
					size="sm"
					variant="outline"
				>
					<Printer className="mr-2 h-4 w-4" />
					Print / Download
				</Button>
			</div>

			<Card className="border-black/[0.07] print:shadow-none">
				<CardContent className="p-8">
					{/* Header */}
					<div className="mb-6 flex items-center justify-between">
						<div className="flex items-center gap-2">
							<div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1a2f5e] font-bold text-sm text-white">
								V
							</div>
							<div>
								<p className="font-extrabold text-[#0d1f3c] text-lg">Venuify</p>
								<p className="text-muted-foreground text-xs">
									Booking Confirmation
								</p>
							</div>
						</div>
						<div className="text-right">
							<p className="text-muted-foreground text-xs">Reference</p>
							<p className="font-bold text-[#0d1f3c]">{booking.bookingRef}</p>
						</div>
					</div>

					<div className="mb-6 flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4">
						<CheckCircle2 className="h-6 w-6 shrink-0 text-green-600" />
						<div>
							<p className="font-bold text-green-700">
								Booking Approved & Confirmed
							</p>
							<p className="text-green-600 text-xs">
								Your hall has been reserved
							</p>
						</div>
					</div>

					<Separator className="my-4" />

					<div className="mb-6 grid grid-cols-2 gap-4 text-sm">
						<div>
							<p className="text-muted-foreground text-xs">Customer Name</p>
							<p className="font-semibold">{booking.customer?.name}</p>
						</div>
						<div>
							<p className="text-muted-foreground text-xs">Email</p>
							<p className="font-semibold">{booking.customer?.email}</p>
						</div>
						<div>
							<p className="text-muted-foreground text-xs">Hall</p>
							<p className="font-semibold">{booking.hall?.name}</p>
						</div>
						<div>
							<p className="text-muted-foreground text-xs">Location</p>
							<p className="flex items-center gap-1 font-semibold">
								<MapPin className="h-3 w-3" />
								{booking.hall?.location}
							</p>
						</div>
						<div>
							<p className="text-muted-foreground text-xs">Event Type</p>
							<p className="font-semibold capitalize">{booking.eventType}</p>
						</div>
						<div>
							<p className="text-muted-foreground text-xs">Event Name</p>
							<p className="font-semibold">{booking.eventName ?? "—"}</p>
						</div>
						<div>
							<p className="text-muted-foreground text-xs">Start Date & Time</p>
							<p className="font-semibold">
								{booking.startDate
									? format(new Date(booking.startDate), "dd MMM yyyy, hh:mm a")
									: "—"}
							</p>
						</div>
						<div>
							<p className="text-muted-foreground text-xs">End Date & Time</p>
							<p className="font-semibold">
								{booking.endDate
									? format(new Date(booking.endDate), "dd MMM yyyy, hh:mm a")
									: "—"}
							</p>
						</div>
						{booking.guestCount && (
							<div>
								<p className="text-muted-foreground text-xs">Expected Guests</p>
								<p className="flex items-center gap-1 font-semibold">
									<Users className="h-3 w-3" />
									{booking.guestCount}
								</p>
							</div>
						)}
						<div>
							<p className="text-muted-foreground text-xs">Payment Status</p>
							<p className="font-semibold capitalize">
								{booking.paymentStatus.replace("_", " ")}
							</p>
						</div>
					</div>

					<Separator className="my-4" />

					<div className="flex items-center justify-between">
						<p className="font-bold text-[#0d1f3c] text-lg">Total Amount</p>
						<p className="font-extrabold text-3xl text-[#1a2f5e]">
							₹{Number(booking.totalAmount).toLocaleString()}
						</p>
					</div>

					{booking.specialRequests && (
						<div className="mt-4 rounded-lg bg-[#f7f8fc] p-3">
							<p className="text-muted-foreground text-xs">Special Requests</p>
							<p className="mt-0.5 text-sm">{booking.specialRequests}</p>
						</div>
					)}

					<Separator className="my-4" />
					<p className="text-center text-muted-foreground text-xs">
						Thank you for booking with Venuify · venuify.app
					</p>
				</CardContent>
			</Card>
		</div>
	);
}
