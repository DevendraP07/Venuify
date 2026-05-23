"use client";

import { Bell, CheckCircle2, Loader2, Lock, Shield } from "lucide-react";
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
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/trpc/react";

export default function AdminSecurityPage() {
	const [broadcastForm, setBroadcastForm] = useState({
		title: "",
		message: "",
		role: "all",
	});
	const [broadcasting, setBroadcasting] = useState(false);

	const broadcastNotification = api.admin.broadcastNotification.useMutation({
		onSuccess: (data) => {
			toast.success(`Notification sent to ${data.sent} users`);
			setBroadcastForm({ title: "", message: "", role: "all" });
		},
		onError: (e) => toast.error(e.message),
	});

	const handleBroadcast = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!broadcastForm.title || !broadcastForm.message) {
			toast.error("Fill all fields");
			return;
		}
		setBroadcasting(true);
		try {
			await broadcastNotification.mutateAsync({
				title: broadcastForm.title,
				message: broadcastForm.message,
				role:
					broadcastForm.role !== "all"
						? (broadcastForm.role as
								| "customer"
								| "hall_manager"
								| "staff"
								| "admin")
						: undefined,
			});
		} finally {
			setBroadcasting(false);
		}
	};

	const securityChecks = [
		{
			label: "HTTPS Enabled",
			status: true,
			desc: "All connections are encrypted via HTTPS",
		},
		{
			label: "Password Encryption",
			status: true,
			desc: "Passwords hashed using bcrypt via BetterAuth",
		},
		{
			label: "SQL Injection Prevention",
			status: true,
			desc: "DrizzleORM parameterised queries prevent SQL injection",
		},
		{
			label: "Role-Based Access Control",
			status: true,
			desc: "All routes protected by role-based middleware",
		},
		{
			label: "Session Management",
			status: true,
			desc: "Sessions expire automatically after inactivity",
		},
		{
			label: "XSS Prevention",
			status: true,
			desc: "Next.js escapes all user-rendered content by default",
		},
		{
			label: "Input Validation",
			status: true,
			desc: "All API inputs validated with Zod schemas",
		},
		{
			label: "Audit Logging",
			status: true,
			desc: "All admin actions logged in system_log table",
		},
	];

	return (
		<div className="space-y-6 p-6">
			<div>
				<h1 className="font-bold text-2xl text-[#0d1f3c]">
					Security & Access Control
				</h1>
				<p className="mt-1 text-muted-foreground text-sm">
					Platform security status and access management
				</p>
			</div>

			{/* Security Status - PRD requirement */}
			<Card className="border-black/[0.07]">
				<CardHeader>
					<CardTitle className="flex items-center gap-2 text-[#0d1f3c] text-base">
						<Shield className="h-5 w-5 text-green-600" />
						Security Checklist
					</CardTitle>
				</CardHeader>
				<CardContent className="space-y-3">
					{securityChecks.map((check) => (
						<div
							className="flex items-start gap-3 rounded-lg border border-black/[0.06] bg-[#f7f8fc] px-4 py-3"
							key={check.label}
						>
							<CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-green-600" />
							<div>
								<p className="font-semibold text-[#0d1f3c] text-sm">
									{check.label}
								</p>
								<p className="text-muted-foreground text-xs">{check.desc}</p>
							</div>
							<Badge className="ml-auto shrink-0 bg-green-100 text-green-700">
								Active
							</Badge>
						</div>
					))}
				</CardContent>
			</Card>

			{/* Authentication Policies */}
			<Card className="border-black/[0.07]">
				<CardHeader>
					<CardTitle className="flex items-center gap-2 text-[#0d1f3c] text-base">
						<Lock className="h-5 w-5 text-[#1a2f5e]" />
						Authentication Policies
					</CardTitle>
				</CardHeader>
				<CardContent className="space-y-3">
					{[
						{ label: "Min Password Length", value: "8 characters" },
						{
							label: "Session Timeout",
							value: "7 days (Remember Me: 30 days)",
						},
						{ label: "Max Login Attempts", value: "Managed by BetterAuth" },
						{ label: "Password Reset Expiry", value: "1 hour" },
						{ label: "Auth Provider", value: "BetterAuth (Email + Password)" },
					].map((item) => (
						<div
							className="flex items-center justify-between rounded-lg bg-[#f7f8fc] px-4 py-2.5"
							key={item.label}
						>
							<p className="text-muted-foreground text-sm">{item.label}</p>
							<p className="font-semibold text-[#0d1f3c] text-sm">
								{item.value}
							</p>
						</div>
					))}
				</CardContent>
			</Card>

			{/* Broadcast Notification - PRD: Admin can send system notifications */}
			<Card className="border-black/[0.07]">
				<CardHeader>
					<CardTitle className="flex items-center gap-2 text-[#0d1f3c] text-base">
						<Bell className="h-5 w-5 text-[#c9a84c]" />
						Broadcast System Notification
					</CardTitle>
				</CardHeader>
				<CardContent>
					<form className="space-y-4" onSubmit={handleBroadcast}>
						<div className="space-y-1.5">
							<Label>Title</Label>
							<Input
								onChange={(e) =>
									setBroadcastForm((p) => ({ ...p, title: e.target.value }))
								}
								placeholder="Notification title"
								required
								value={broadcastForm.title}
							/>
						</div>
						<div className="space-y-1.5">
							<Label>Message</Label>
							<Textarea
								onChange={(e) =>
									setBroadcastForm((p) => ({ ...p, message: e.target.value }))
								}
								placeholder="Notification message..."
								required
								rows={3}
								value={broadcastForm.message}
							/>
						</div>
						{/* PRD: Target role selection */}
						<div className="space-y-1.5">
							<Label>Send To</Label>
							<Select
								onValueChange={(v) =>
									setBroadcastForm((p) => ({ ...p, role: v }))
								}
								value={broadcastForm.role}
							>
								<SelectTrigger>
									<SelectValue />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="all">All Users</SelectItem>
									<SelectItem value="customer">Customers Only</SelectItem>
									<SelectItem value="hall_manager">
										Hall Managers Only
									</SelectItem>
									<SelectItem value="staff">Staff Only</SelectItem>
									<SelectItem value="admin">Admins Only</SelectItem>
								</SelectContent>
							</Select>
						</div>
						<Button
							className="bg-[#1a2f5e] text-white hover:bg-[#243d7a]"
							disabled={broadcasting}
							type="submit"
						>
							{broadcasting ? (
								<>
									<Loader2 className="mr-2 h-4 w-4 animate-spin" />
									Sending...
								</>
							) : (
								<>
									<Bell className="mr-2 h-4 w-4" />
									Send Broadcast
								</>
							)}
						</Button>
					</form>
				</CardContent>
			</Card>
		</div>
	);
}
