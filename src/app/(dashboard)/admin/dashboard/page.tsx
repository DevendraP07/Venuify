"use client";

import {
	Activity,
	ArrowRight,
	Building2,
	CalendarCheck,
	CreditCard,
	Shield,
	Users,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/trpc/react";

export default function AdminDashboard() {
	const { data: stats, isLoading } = api.admin.systemStats.useQuery();
	const { data: logs } = api.admin.logs.useQuery({ limit: 5 });

	return (
		<div className="space-y-6 p-6">
			<div>
				<h1 className="font-bold text-2xl text-[#0d1f3c]">Admin Dashboard</h1>
				<p className="mt-1 text-muted-foreground text-sm">
					System overview and platform management
				</p>
			</div>

			{isLoading ? (
				<div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
					{[1, 2, 3, 4].map((i) => (
						<Skeleton className="h-28 rounded-xl" key={i} />
					))}
				</div>
			) : (
				<>
					{/* User stats */}
					<div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
						{[
							{
								label: "Total Users",
								value: stats?.users.total ?? 0,
								icon: Users,
								color: "text-[#1a2f5e]",
								bg: "bg-blue-50",
								href: "/admin/users",
							},
							{
								label: "Total Halls",
								value: stats?.halls.total ?? 0,
								icon: Building2,
								color: "text-amber-700",
								bg: "bg-amber-50",
								href: "/admin/halls",
							},
							{
								label: "Total Bookings",
								value: stats?.bookings.total ?? 0,
								icon: CalendarCheck,
								color: "text-green-700",
								bg: "bg-green-50",
								href: "/admin/bookings",
							},
							{
								label: "Total Revenue",
								value: `₹${((stats?.revenue.total ?? 0) / 1000).toFixed(1)}K`,
								icon: CreditCard,
								color: "text-purple-700",
								bg: "bg-purple-50",
								href: "/admin/bookings",
							},
						].map((s) => {
							const Icon = s.icon;
							return (
								<Link href={s.href} key={s.label}>
									<Card className="cursor-pointer border-black/[0.07] transition hover:shadow-md">
										<CardContent className="p-5">
											<div className="flex items-center justify-between">
												<div>
													<p className="text-muted-foreground text-xs">
														{s.label}
													</p>
													<p
														className={`mt-1 font-extrabold text-2xl ${s.color}`}
													>
														{s.value}
													</p>
												</div>
												<div className={`rounded-xl p-3 ${s.bg}`}>
													<Icon className={`h-5 w-5 ${s.color}`} />
												</div>
											</div>
										</CardContent>
									</Card>
								</Link>
							);
						})}
					</div>

					{/* Breakdown stats */}
					<div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
						<Card className="border-black/[0.07]">
							<CardHeader>
								<CardTitle className="flex items-center gap-2 text-[#0d1f3c] text-sm">
									<Users className="h-4 w-4" />
									Users Breakdown
								</CardTitle>
							</CardHeader>
							<CardContent className="space-y-2">
								{[
									{
										label: "Customers",
										value: stats?.users.customers ?? 0,
										color: "text-blue-700",
									},
									{
										label: "Hall Managers",
										value: stats?.users.managers ?? 0,
										color: "text-amber-700",
									},
									{
										label: "Staff",
										value: stats?.users.staff ?? 0,
										color: "text-green-700",
									},
									{
										label: "Active Users",
										value: stats?.users.active ?? 0,
										color: "text-[#1a2f5e]",
									},
								].map((item) => (
									<div
										className="flex items-center justify-between rounded-lg bg-[#f7f8fc] px-3 py-2"
										key={item.label}
									>
										<p className="text-muted-foreground text-sm">
											{item.label}
										</p>
										<p className={`font-bold ${item.color}`}>{item.value}</p>
									</div>
								))}
							</CardContent>
						</Card>

						<Card className="border-black/[0.07]">
							<CardHeader>
								<CardTitle className="flex items-center gap-2 text-[#0d1f3c] text-sm">
									<CalendarCheck className="h-4 w-4" />
									Bookings Breakdown
								</CardTitle>
							</CardHeader>
							<CardContent className="space-y-2">
								{[
									{
										label: "Pending",
										value: stats?.bookings.pending ?? 0,
										color: "text-amber-700",
									},
									{
										label: "Approved",
										value: stats?.bookings.approved ?? 0,
										color: "text-green-700",
									},
									{
										label: "Completed",
										value: stats?.bookings.completed ?? 0,
										color: "text-blue-700",
									},
									{
										label: "Cancelled",
										value: stats?.bookings.cancelled ?? 0,
										color: "text-red-700",
									},
								].map((item) => (
									<div
										className="flex items-center justify-between rounded-lg bg-[#f7f8fc] px-3 py-2"
										key={item.label}
									>
										<p className="text-muted-foreground text-sm">
											{item.label}
										</p>
										<p className={`font-bold ${item.color}`}>{item.value}</p>
									</div>
								))}
							</CardContent>
						</Card>

						<Card className="border-black/[0.07]">
							<CardHeader>
								<CardTitle className="flex items-center gap-2 text-[#0d1f3c] text-sm">
									<Activity className="h-4 w-4" />
									Recent Logs
								</CardTitle>
							</CardHeader>
							<CardContent className="space-y-2">
								{logs?.slice(0, 4).map((l) => (
									<div className="rounded-lg bg-[#f7f8fc] px-3 py-2" key={l.id}>
										<p className="font-medium text-[#0d1f3c] text-xs">
											{l.action}
										</p>
										<p className="text-[10px] text-muted-foreground">
											{l.actor?.name} · {l.entity}
										</p>
									</div>
								))}
								<Button
									asChild
									className="w-full text-[#1a2f5e]"
									size="sm"
									variant="ghost"
								>
									<Link href="/admin/logs">
										View all logs <ArrowRight className="ml-1 h-3 w-3" />
									</Link>
								</Button>
							</CardContent>
						</Card>
					</div>
				</>
			)}

			{/* Quick Actions */}
			<div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
				<Button
					asChild
					className="h-11 bg-[#1a2f5e] text-white hover:bg-[#243d7a]"
				>
					<Link href="/admin/users">
						<Users className="mr-2 h-4 w-4" />
						Manage Users
					</Link>
				</Button>
				<Button
					asChild
					className="h-11 border-[#1a2f5e]/20 text-[#1a2f5e]"
					variant="outline"
				>
					<Link href="/admin/logs">
						<Activity className="mr-2 h-4 w-4" />
						System Logs
					</Link>
				</Button>
				<Button
					asChild
					className="h-11 border-[#1a2f5e]/20 text-[#1a2f5e]"
					variant="outline"
				>
					<Link href="/admin/security">
						<Shield className="mr-2 h-4 w-4" />
						Security
					</Link>
				</Button>
			</div>
		</div>
	);
}
