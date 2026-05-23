"use client";

import { format } from "date-fns";
import { CreditCard, Download } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/trpc/react";

const STATUS_COLORS: Record<string, string> = {
	pending: "bg-yellow-100 text-yellow-700",
	advance_paid: "bg-blue-100 text-blue-700",
	fully_paid: "bg-green-100 text-green-700",
	overdue: "bg-red-100 text-red-700",
	refunded: "bg-gray-100 text-gray-600",
};

const METHOD_ICONS: Record<string, string> = {
	card: "💳",
	upi: "📱",
	cash: "💵",
	online: "🌐",
};

export default function ManagerPaymentsPage() {
	// PRD: Payment status filter - Paid/Pending/Overdue
	const [statusFilter, setStatusFilter] = useState("all");
	const { data: payments, isLoading } = api.payment.managerPayments.useQuery(
		statusFilter !== "all"
			? {
					status: statusFilter as
						| "pending"
						| "advance_paid"
						| "fully_paid"
						| "overdue"
						| "refunded",
				}
			: undefined,
	);
	const { data: summary } = api.payment.financialSummary.useQuery();

	// PRD: Download financial report PDF/Excel
	const downloadReport = () => {
		if (!payments) return;
		const csv = [
			"Payment Ref,Customer,Hall,Type,Method,Amount,Status,Date",
			...payments.map(
				(p) =>
					`"${p.paymentRef}","${p.customer?.name}","${p.booking?.hall?.name}","${p.paymentType}","${p.method}","${p.amount}","${p.status}","${p.paidAt ? format(new Date(p.paidAt), "dd/MM/yyyy") : "—"}"`,
			),
		].join("\n");
		const blob = new Blob([csv], { type: "text/csv" });
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = "financial-report.csv";
		a.click();
		URL.revokeObjectURL(url);
		toast.success("Financial report downloaded!");
	};

	return (
		<div className="space-y-6 p-6">
			<div className="flex flex-wrap items-center justify-between gap-3">
				<div>
					<h1 className="font-bold text-2xl text-[#0d1f3c]">
						Payment Tracking
					</h1>
					<p className="mt-1 text-muted-foreground text-sm">
						Track all customer payments and dues
					</p>
				</div>
				<Button
					className="border-[#1a2f5e]/20 text-[#1a2f5e]"
					onClick={downloadReport}
					size="sm"
					variant="outline"
				>
					<Download className="mr-2 h-4 w-4" />
					Financial Report
				</Button>
			</div>

			{/* Summary cards */}
			<div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
				{[
					{
						label: "Total Revenue",
						value: `₹${(summary?.totalRevenue ?? 0).toLocaleString()}`,
						color: "text-green-700",
						bg: "bg-green-50",
					},
					{
						label: "Pending Dues",
						value: `₹${(summary?.pendingDues ?? 0).toLocaleString()}`,
						color: "text-amber-700",
						bg: "bg-amber-50",
					},
					{
						label: "Transactions",
						value: String(summary?.totalTransactions ?? 0),
						color: "text-[#1a2f5e]",
						bg: "bg-blue-50",
					},
					{
						label: "Paid",
						value: String(summary?.paidTransactions ?? 0),
						color: "text-green-700",
						bg: "bg-green-50",
					},
				].map((s) => (
					<Card className="border-black/[0.07]" key={s.label}>
						<CardContent className="p-5">
							<p className="text-muted-foreground text-xs">{s.label}</p>
							<p className={`mt-1 font-extrabold text-2xl ${s.color}`}>
								{s.value}
							</p>
						</CardContent>
					</Card>
				))}
			</div>

			{/* Status filter - PRD: Paid/Pending/Overdue */}
			<div className="flex flex-wrap gap-2">
				{["all", "pending", "advance_paid", "fully_paid", "overdue"].map(
					(s) => (
						<Button
							className={
								statusFilter === s
									? "bg-[#1a2f5e] text-white"
									: "border-black/10 text-[#555]"
							}
							key={s}
							onClick={() => setStatusFilter(s)}
							size="sm"
							variant={statusFilter === s ? "default" : "outline"}
						>
							{s === "all"
								? "All"
								: s.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}
						</Button>
					),
				)}
			</div>

			{isLoading ? (
				<div className="space-y-3">
					{[1, 2, 3].map((i) => (
						<Skeleton className="h-24 rounded-xl" key={i} />
					))}
				</div>
			) : payments?.length === 0 ? (
				<div className="py-20 text-center">
					<CreditCard className="mx-auto mb-3 h-12 w-12 text-muted-foreground" />
					<p className="text-muted-foreground text-sm">No payments found.</p>
				</div>
			) : (
				<div className="space-y-3">
					{payments?.map((p) => (
						<Card className="border-black/[0.07]" key={p.id}>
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
												{p.status.replace(/_/g, " ")}
											</Badge>
											<Badge className="capitalize" variant="outline">
												{p.paymentType}
											</Badge>
										</div>
										<p className="font-medium text-[#1a2f5e] text-sm">
											{p.booking?.hall?.name}
										</p>
										<p className="text-[#0d1f3c] text-sm">
											{p.customer?.name} · {p.customer?.email}
										</p>
										<p className="text-muted-foreground text-xs capitalize">
											{p.method} ·{" "}
											{p.paidAt
												? format(new Date(p.paidAt), "dd MMM yyyy")
												: "—"}
										</p>
									</div>
									<p className="font-extrabold text-[#0d1f3c] text-xl">
										₹{Number(p.amount).toLocaleString()}
									</p>
								</div>
							</CardContent>
						</Card>
					))}
				</div>
			)}
		</div>
	);
}
