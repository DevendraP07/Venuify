"use client";

import { Loader2, Mail, Save } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/trpc/react";

export default function CustomerProfilePage() {
	const utils = api.useUtils();
	const { data: profile, isLoading } = api.profile.me.useQuery();
	const updateProfile = api.profile.update.useMutation({
		onSuccess: () => {
			toast.success("Profile updated!");
			void utils.profile.me.invalidate();
		},
		onError: (e) => toast.error(e.message),
	});

	const [form, setForm] = useState({ name: "", phone: "", address: "" });
	const [saving, setSaving] = useState(false);

	useEffect(() => {
		if (profile)
			setForm({
				name: profile.name ?? "",
				phone: profile.phone ?? "",
				address: profile.address ?? "",
			});
	}, [profile]);

	const handleSave = async (e: React.FormEvent) => {
		e.preventDefault();
		setSaving(true);
		try {
			await updateProfile.mutateAsync({
				name: form.name,
				phone: form.phone,
				address: form.address,
			});
		} finally {
			setSaving(false);
		}
	};

	if (isLoading)
		return (
			<div className="p-6">
				<Skeleton className="h-64 rounded-xl" />
			</div>
		);

	return (
		<div className="max-w-2xl space-y-6 p-6">
			<div>
				<h1 className="font-bold text-2xl text-[#0d1f3c]">My Profile</h1>
				<p className="mt-1 text-muted-foreground text-sm">
					Manage your personal information
				</p>
			</div>

			{/* Avatar */}
			<Card className="border-black/[0.07]">
				<CardContent className="flex items-center gap-4 p-5">
					<div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#1a2f5e] font-bold text-2xl text-white">
						{profile?.name?.charAt(0).toUpperCase()}
					</div>
					<div>
						<p className="font-bold text-[#0d1f3c] text-lg">{profile?.name}</p>
						<div className="mt-0.5 flex items-center gap-2">
							<Mail className="h-3 w-3 text-muted-foreground" />
							<p className="text-muted-foreground text-sm">{profile?.email}</p>
						</div>
						<Badge className="mt-1.5 bg-blue-100 text-blue-700 capitalize">
							Customer
						</Badge>
					</div>
				</CardContent>
			</Card>

			{/* Edit form */}
			<Card className="border-black/[0.07]">
				<CardHeader>
					<CardTitle className="text-[#0d1f3c] text-base">
						Personal Information
					</CardTitle>
				</CardHeader>
				<CardContent>
					<form className="space-y-4" onSubmit={handleSave}>
						<div className="space-y-1.5">
							<Label htmlFor="name">Full Name</Label>
							<Input
								id="name"
								onChange={(e) =>
									setForm((p) => ({ ...p, name: e.target.value }))
								}
								required
								value={form.name}
							/>
						</div>
						<div className="space-y-1.5">
							<Label htmlFor="phone">Phone Number</Label>
							<Input
								id="phone"
								onChange={(e) =>
									setForm((p) => ({ ...p, phone: e.target.value }))
								}
								placeholder="+91 98765 43210"
								type="tel"
								value={form.phone}
							/>
						</div>
						<div className="space-y-1.5">
							<Label htmlFor="address">Address</Label>
							<Input
								id="address"
								onChange={(e) =>
									setForm((p) => ({ ...p, address: e.target.value }))
								}
								placeholder="Your address"
								value={form.address}
							/>
						</div>
						<Button
							className="bg-[#1a2f5e] text-white hover:bg-[#243d7a]"
							disabled={saving}
							type="submit"
						>
							{saving ? (
								<>
									<Loader2 className="mr-2 h-4 w-4 animate-spin" />
									Saving...
								</>
							) : (
								<>
									<Save className="mr-2 h-4 w-4" />
									Save Changes
								</>
							)}
						</Button>
					</form>
				</CardContent>
			</Card>

			{/* Account info */}
			<Card className="border-black/[0.07]">
				<CardHeader>
					<CardTitle className="text-[#0d1f3c] text-base">
						Account Information
					</CardTitle>
				</CardHeader>
				<CardContent className="space-y-3 text-sm">
					<div className="flex items-center justify-between">
						<span className="text-muted-foreground">Email</span>
						<span className="font-medium">{profile?.email}</span>
					</div>
					<Separator />
					<div className="flex items-center justify-between">
						<span className="text-muted-foreground">Role</span>
						<Badge className="bg-blue-100 text-blue-700">Customer</Badge>
					</div>
					<Separator />
					<div className="flex items-center justify-between">
						<span className="text-muted-foreground">Member Since</span>
						<span className="font-medium">
							{profile?.createdAt
								? new Date(profile.createdAt).getFullYear()
								: "—"}
						</span>
					</div>
				</CardContent>
			</Card>
		</div>
	);
}
