"use client";

import { format } from "date-fns";
import {
	Ban,
	CheckCircle,
	Download,
	Search,
	Trash2,
	UserCog,
	Users,
} from "lucide-react";
import { useState } from "react";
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
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";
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

const ROLE_COLORS: Record<string, string> = {
	customer: "bg-blue-100 text-blue-700",
	hall_manager: "bg-amber-100 text-amber-700",
	staff: "bg-green-100 text-green-700",
	admin: "bg-purple-100 text-purple-700",
};

export default function AdminUsersPage() {
	const [roleFilter, setRoleFilter] = useState("all");
	const [search, setSearch] = useState("");
	const [editUser, setEditUser] = useState<{
		id: string;
		name: string;
		role: string;
	} | null>(null);
	const [newRole, setNewRole] = useState("");
	const utils = api.useUtils();

	const { data: users, isLoading } = api.admin.listUsers.useQuery(
		roleFilter !== "all"
			? { role: roleFilter as "customer" | "hall_manager" | "staff" | "admin" }
			: undefined,
	);

	const updateRole = api.admin.updateUserRole.useMutation({
		onSuccess: () => {
			toast.success("Role updated");
			setEditUser(null);
			void utils.admin.listUsers.invalidate();
		},
		onError: (e) => toast.error(e.message),
	});
	const toggleStatus = api.admin.toggleUserStatus.useMutation({
		onSuccess: (_, v) => {
			toast.success(`User ${v.isActive ? "activated" : "suspended"}`);
			void utils.admin.listUsers.invalidate();
		},
		onError: (e) => toast.error(e.message),
	});
	const deleteUser = api.admin.deleteUser.useMutation({
		onSuccess: () => {
			toast.success("User deleted");
			void utils.admin.listUsers.invalidate();
		},
		onError: (e) => toast.error(e.message),
	});

	// PRD: Export user list CSV
	const downloadCSV = () => {
		if (!users) return;
		const csv = [
			"Name,Email,Role,Status,Joined",
			...users.map(
				(u) =>
					`"${u.name}","${u.email}","${u.role}","${u.isActive ? "Active" : "Suspended"}","${format(new Date(u.createdAt), "dd/MM/yyyy")}"`,
			),
		].join("\n");
		const blob = new Blob([csv], { type: "text/csv" });
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = "users-export.csv";
		a.click();
		URL.revokeObjectURL(url);
		toast.success("User list exported!");
	};

	const filtered = users?.filter(
		(u) =>
			search === "" ||
			u.name.toLowerCase().includes(search.toLowerCase()) ||
			u.email.toLowerCase().includes(search.toLowerCase()),
	);

	return (
		<div className="space-y-6 p-6">
			<div className="flex flex-wrap items-center justify-between gap-3">
				<div>
					<h1 className="font-bold text-2xl text-[#0d1f3c]">User Management</h1>
					<p className="mt-1 text-muted-foreground text-sm">
						Manage customers, managers, and staff
					</p>
				</div>
				<Button
					className="border-[#1a2f5e]/20 text-[#1a2f5e]"
					onClick={downloadCSV}
					size="sm"
					variant="outline"
				>
					<Download className="mr-2 h-4 w-4" />
					Export CSV
				</Button>
			</div>

			<div className="flex flex-col gap-3 sm:flex-row">
				<div className="relative flex-1">
					<Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
					<Input
						className="pl-9"
						onChange={(e) => setSearch(e.target.value)}
						placeholder="Search by name or email..."
						value={search}
					/>
				</div>
				{/* PRD: Role selection dropdown */}
				<Select onValueChange={setRoleFilter} value={roleFilter}>
					<SelectTrigger className="w-full sm:w-48">
						<SelectValue placeholder="Filter by role" />
					</SelectTrigger>
					<SelectContent>
						<SelectItem value="all">All Roles</SelectItem>
						<SelectItem value="customer">Customer</SelectItem>
						<SelectItem value="hall_manager">Hall Manager</SelectItem>
						<SelectItem value="staff">Staff</SelectItem>
						<SelectItem value="admin">Admin</SelectItem>
					</SelectContent>
				</Select>
			</div>

			{isLoading ? (
				<div className="space-y-3">
					{[1, 2, 3, 4, 5].map((i) => (
						<Skeleton className="h-20 rounded-xl" key={i} />
					))}
				</div>
			) : filtered?.length === 0 ? (
				<div className="py-20 text-center">
					<Users className="mx-auto mb-3 h-12 w-12 text-muted-foreground" />
					<p className="text-muted-foreground">No users found.</p>
				</div>
			) : (
				<div className="space-y-3">
					{filtered?.map((u) => (
						<Card
							className={`border-black/[0.07] ${!u.isActive ? "opacity-60" : ""}`}
							key={u.id}
						>
							<CardContent className="p-4">
								<div className="flex flex-wrap items-center justify-between gap-3">
									<div className="flex items-center gap-3">
										<div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#1a2f5e] font-bold text-sm text-white">
											{u.name.charAt(0).toUpperCase()}
										</div>
										<div>
											<div className="flex flex-wrap items-center gap-2">
												<p className="font-semibold text-[#0d1f3c]">{u.name}</p>
												<Badge className={ROLE_COLORS[u.role] ?? ""}>
													{u.role.replace("_", " ")}
												</Badge>
												{!u.isActive && (
													<Badge className="bg-red-100 text-red-700">
														Suspended
													</Badge>
												)}
											</div>
											<p className="text-muted-foreground text-xs">{u.email}</p>
											<p className="text-muted-foreground text-xs">
												Joined: {format(new Date(u.createdAt), "dd MMM yyyy")}
											</p>
										</div>
									</div>
									<div className="flex flex-wrap gap-2">
										{/* Role update */}
										<Dialog
											onOpenChange={(o) => !o && setEditUser(null)}
											open={editUser?.id === u.id}
										>
											<DialogTrigger asChild>
												<Button
													className="border-[#1a2f5e]/20 text-[#1a2f5e]"
													onClick={() => {
														setEditUser({
															id: u.id,
															name: u.name,
															role: u.role,
														});
														setNewRole(u.role);
													}}
													size="sm"
													variant="outline"
												>
													<UserCog className="mr-1.5 h-3.5 w-3.5" />
													Role
												</Button>
											</DialogTrigger>
											<DialogContent className="max-w-sm">
												<DialogHeader>
													<DialogTitle>
														Update Role — {editUser?.name}
													</DialogTitle>
												</DialogHeader>
												<div className="space-y-3">
													<Select onValueChange={setNewRole} value={newRole}>
														<SelectTrigger>
															<SelectValue />
														</SelectTrigger>
														<SelectContent>
															<SelectItem value="customer">Customer</SelectItem>
															<SelectItem value="hall_manager">
																Hall Manager
															</SelectItem>
															<SelectItem value="staff">Staff</SelectItem>
															<SelectItem value="admin">Admin</SelectItem>
														</SelectContent>
													</Select>
													<div className="flex justify-end gap-2">
														<Button
															onClick={() => setEditUser(null)}
															variant="outline"
														>
															Cancel
														</Button>
														<Button
															className="bg-[#1a2f5e] text-white"
															onClick={() =>
																updateRole.mutate({
																	userId: u.id,
																	role: newRole as
																		| "customer"
																		| "hall_manager"
																		| "staff"
																		| "admin",
																})
															}
														>
															Update
														</Button>
													</div>
												</div>
											</DialogContent>
										</Dialog>

										{/* Suspend/Activate */}
										<Button
											className={
												u.isActive
													? "border-orange-200 text-orange-600 hover:bg-orange-50"
													: "border-green-200 text-green-600 hover:bg-green-50"
											}
											onClick={() =>
												toggleStatus.mutate({
													userId: u.id,
													isActive: !u.isActive,
												})
											}
											size="sm"
											variant="outline"
										>
											{u.isActive ? (
												<>
													<Ban className="mr-1.5 h-3.5 w-3.5" />
													Suspend
												</>
											) : (
												<>
													<CheckCircle className="mr-1.5 h-3.5 w-3.5" />
													Activate
												</>
											)}
										</Button>

										{/* Delete */}
										<AlertDialog>
											<AlertDialogTrigger asChild>
												<Button
													className="border-red-200 text-red-600 hover:bg-red-50"
													size="sm"
													variant="outline"
												>
													<Trash2 className="h-3.5 w-3.5" />
												</Button>
											</AlertDialogTrigger>
											<AlertDialogContent>
												<AlertDialogHeader>
													<AlertDialogTitle>Delete User?</AlertDialogTitle>
													<AlertDialogDescription>
														This will permanently delete {u.name}&apos;s account
														and all associated data.
													</AlertDialogDescription>
												</AlertDialogHeader>
												<AlertDialogFooter>
													<AlertDialogCancel>Cancel</AlertDialogCancel>
													<AlertDialogAction
														className="bg-red-600 text-white"
														onClick={() => deleteUser.mutate({ userId: u.id })}
													>
														Delete
													</AlertDialogAction>
												</AlertDialogFooter>
											</AlertDialogContent>
										</AlertDialog>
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
