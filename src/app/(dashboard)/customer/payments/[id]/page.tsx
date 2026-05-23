"use client";

import { format } from "date-fns";
import { CheckCircle2, Printer } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/trpc/react";

export default function PaymentReceiptPage() {
	const params = useParams();
	const paymentId = params.id as string;
	const { data: payment, isLoading } = api.payment.getById.useQuery({
		id: paymentId,
	});

	if (isLoading)
		return (
			<div className="p-6">
				<Skeleton className="h-96 rounded-xl" />
			</div>
		);
	if (!payment)
		return (
			<div className="p-6 text-center text-muted-foreground">
				Payment not found.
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
					<Link href="/customer/payments">← Back</Link>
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

			{/* Receipt Card - printable */}
			<Card className="border-black/[0.07] print:shadow-none" id="receipt">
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
									Event Hall Booking Platform
								</p>
							</div>
						</div>
						<div className="text-right">
							<p className="text-muted-foreground text-xs">Receipt</p>
							<p className="font-bold text-[#0d1f3c]">{payment.paymentRef}</p>
						</div>
					</div>

					<div className="mb-6 flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4">
						<CheckCircle2 className="h-6 w-6 shrink-0 text-green-600" />
						<div>
							<p className="font-bold text-green-700">Payment Successful</p>
							<p className="text-green-600 text-xs">
								{payment.paidAt
									? format(new Date(payment.paidAt), "dd MMMM yyyy, hh:mm a")
									: "—"}
							</p>
						</div>
					</div>

					<Separator className="my-4" />

					<div className="mb-6 grid grid-cols-2 gap-4 text-sm">
						<div>
							<p className="text-muted-foreground text-xs">Customer</p>
							<p className="font-semibold">{payment.customer?.name}</p>
						</div>
						<div>
							<p className="text-muted-foreground text-xs">Email</p>
							<p className="font-semibold">{payment.customer?.email}</p>
						</div>
						<div>
							<p className="text-muted-foreground text-xs">Hall</p>
							<p className="font-semibold">{payment.booking?.hall?.name}</p>
						</div>
						<div>
							<p className="text-muted-foreground text-xs">Booking Ref</p>
							<p className="font-semibold">{payment.booking?.bookingRef}</p>
						</div>
						<div>
							<p className="text-muted-foreground text-xs">Event Type</p>
							<p className="font-semibold capitalize">
								{payment.booking?.eventType}
							</p>
						</div>
						<div>
							<p className="text-muted-foreground text-xs">Payment Method</p>
							<p className="font-semibold capitalize">{payment.method}</p>
						</div>
						<div>
							<p className="text-muted-foreground text-xs">Payment Type</p>
							<p className="font-semibold capitalize">{payment.paymentType}</p>
						</div>
						<div>
							<p className="text-muted-foreground text-xs">Transaction ID</p>
							<p className="font-semibold text-xs">{payment.transactionId}</p>
						</div>
					</div>

					<Separator className="my-4" />

					<div className="flex items-center justify-between">
						<p className="font-bold text-[#0d1f3c] text-lg">Total Paid</p>
						<p className="font-extrabold text-3xl text-[#1a2f5e]">
							₹{Number(payment.amount).toLocaleString()}
						</p>
					</div>

					{payment.remarks && (
						<p className="mt-4 text-muted-foreground text-xs">
							Remarks: {payment.remarks}
						</p>
					)}

					<Separator className="my-4" />
					<p className="text-center text-muted-foreground text-xs">
						Thank you for using Venuify · venuify.app
					</p>
				</CardContent>
			</Card>
		</div>
	);
}
