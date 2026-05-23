"use client";

import { format } from "date-fns";
import { CreditCard, Download } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/trpc/react";

const METHOD_ICONS: Record<string, string> = {
	card: "💳",
	upi: "📱",
	cash: "💵",
	online: "🌐",
};
const STATUS_COLORS: Record<string, string> = {
	pending: "bg-yellow-100 text-yellow-700",
	advance_paid: "bg-blue-100 text-blue-700",
	fully_paid: "bg-green-100 text-green-700",
	overdue: "bg-red-100 text-red-700",
	refunded: "bg-gray-100 text-gray-600",
};

export default function CustomerPaymentsPage() {
	const { data: payments, isLoading } = api.payment.myPayments.useQuery();

	const totalPaid =
		payments?.reduce((sum, p) => sum + Number(p.amount), 0) ?? 0;
	const pending = payments?.filter((p) => p.status === "pending").length ?? 0;

	return (
		<div className="space-y-6 p-6">
			<div>
				<h1 className="font-bold text-2xl text-[#0d1f3c]">Payment History</h1>
				<p className="mt-1 text-muted-foreground text-sm">
					All your payments and receipts
				</p>
			</div>

			{/* Summary cards */}
			<div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
				<Card className="border-black/[0.07]">
					<CardContent className="p-5">
						<p className="text-muted-foreground text-xs">Total Paid</p>
						<p className="font-extrabold text-2xl text-[#1a2f5e]">
							₹{totalPaid.toLocaleString()}
						</p>
					</CardContent>
				</Card>
				<Card className="border-black/[0.07]">
					<CardContent className="p-5">
						<p className="text-muted-foreground text-xs">Total Transactions</p>
						<p className="font-extrabold text-2xl text-[#0d1f3c]">
							{payments?.length ?? 0}
						</p>
					</CardContent>
				</Card>
				<Card className="border-black/[0.07]">
					<CardContent className="p-5">
						<p className="text-muted-foreground text-xs">Pending</p>
						<p className="font-extrabold text-2xl text-[#c9a84c]">{pending}</p>
					</CardContent>
				</Card>
			</div>

			{/* Payment list */}
			{isLoading ? (
				<div className="space-y-3">
					{[1, 2, 3].map((i) => (
						<Skeleton className="h-24 rounded-xl" key={i} />
					))}
				</div>
			) : payments?.length === 0 ? (
				<div className="py-20 text-center">
					<CreditCard className="mx-auto mb-3 h-12 w-12 text-muted-foreground" />
					<p className="text-muted-foreground text-sm">No payments yet.</p>
				</div>
			) : (
				<div className="space-y-3">
					{payments?.map((p) => (
						<Card
							className="border-black/[0.07] transition hover:shadow-md"
							key={p.id}
						>
							<CardContent className="p-5">
								<div className="flex flex-wrap items-center justify-between gap-3">
									<div className="space-y-0.5">
										<div className="flex flex-wrap items-center gap-2">
											<span className="text-lg">
												{METHOD_ICONS[p.method] ?? "💳"}
											</span>
											<span className="font-bold text-[#0d1f3c]">
												{p.paymentRef}
											</span>
											<Badge className={STATUS_COLORS[p.status] ?? ""}>
												{p.status.replace("_", " ")}
											</Badge>
											<Badge className="capitalize" variant="outline">
												{p.paymentType}
											</Badge>
										</div>
										<p className="font-medium text-[#1a2f5e] text-sm">
											{p.booking?.hall?.name}
										</p>
										<p className="text-muted-foreground text-xs capitalize">
											{p.booking?.eventType} · {p.method} ·{" "}
											{p.paidAt
												? format(new Date(p.paidAt), "dd MMM yyyy")
												: "—"}
										</p>
									</div>
									<div className="flex flex-col items-end gap-2">
										<p className="font-extrabold text-[#0d1f3c] text-xl">
											₹{Number(p.amount).toLocaleString()}
										</p>
										<div className="flex gap-2">
											<Button
												asChild
												className="border-[#1a2f5e]/20 text-[#1a2f5e]"
												size="sm"
												variant="outline"
											>
												<Link href={`/customer/payments/${p.id}`}>
													<Download className="mr-1 h-3 w-3" />
													Receipt
												</Link>
											</Button>
										</div>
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
