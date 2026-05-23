"use client";

import { Loader2, Save } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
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
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/trpc/react";

const FACILITY_OPTIONS = [
	"AC",
	"WiFi",
	"Parking",
	"Catering",
	"Stage",
	"Sound System",
	"Projector",
	"LED Walls",
	"Generator Backup",
	"Changing Rooms",
	"CCTV",
	"Security",
	"Lift",
	"Valet Parking",
	"Outdoor Area",
];

export default function EditHallPage() {
	const params = useParams();
	const router = useRouter();
	const hallId = params.id as string;
	const utils = api.useUtils();

	const { data: hall, isLoading } = api.hall.getById.useQuery({ id: hallId });
	const updateHall = api.hall.update.useMutation({
		onSuccess: () => {
			toast.success("Hall updated!");
			void utils.hall.myHalls.invalidate();
			router.push("/manager/halls");
		},
		onError: (e) => toast.error(e.message),
	});

	const [form, setForm] = useState({
		name: "",
		description: "",
		hallType: "medium" as "small" | "medium" | "large" | "luxury",
		capacity: "",
		pricePerHour: "",
		pricePerDay: "",
		location: "",
		address: "",
		facilities: [] as string[],
		isAvailable: true,
	});
	const [saving, setSaving] = useState(false);

	useEffect(() => {
		if (hall) {
			const facs = (() => {
				try {
					return JSON.parse(hall.facilities ?? "[]") as string[];
				} catch {
					return [];
				}
			})();
			setForm({
				name: hall.name,
				description: hall.description ?? "",
				hallType: hall.hallType,
				capacity: String(hall.capacity),
				pricePerHour: String(hall.pricePerHour),
				pricePerDay: hall.pricePerDay ? String(hall.pricePerDay) : "",
				location: hall.location,
				address: hall.address ?? "",
				facilities: facs,
				isAvailable: hall.isAvailable,
			});
		}
	}, [hall]);

	const toggleFacility = (f: string) => {
		setForm((p) => ({
			...p,
			facilities: p.facilities.includes(f)
				? p.facilities.filter((x) => x !== f)
				: [...p.facilities, f],
		}));
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setSaving(true);
		try {
			await updateHall.mutateAsync({
				id: hallId,
				name: form.name,
				description: form.description,
				hallType: form.hallType,
				capacity: parseInt(form.capacity, 10),
				pricePerHour: form.pricePerHour,
				pricePerDay: form.pricePerDay || undefined,
				location: form.location,
				address: form.address,
				facilities: form.facilities,
				isAvailable: form.isAvailable,
			});
		} finally {
			setSaving(false);
		}
	};

	if (isLoading)
		return (
			<div className="space-y-4 p-6">
				{[1, 2, 3].map((i) => (
					<Skeleton className="h-32 rounded-xl" key={i} />
				))}
			</div>
		);

	return (
		<div className="max-w-2xl space-y-6 p-6">
			<div className="flex items-center gap-3">
				<Button
					asChild
					className="text-muted-foreground"
					size="sm"
					variant="ghost"
				>
					<Link href="/manager/halls">← Back</Link>
				</Button>
				<h1 className="font-bold text-2xl text-[#0d1f3c]">Edit Hall</h1>
			</div>

			<form className="space-y-5" onSubmit={handleSubmit}>
				<Card className="border-black/[0.07]">
					<CardHeader>
						<CardTitle className="text-[#0d1f3c] text-sm">
							Basic Information
						</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4">
						<div className="flex items-center justify-between rounded-lg border border-black/[0.07] px-4 py-3">
							<div>
								<p className="font-medium text-[#0d1f3c] text-sm">
									Hall Available
								</p>
								<p className="text-muted-foreground text-xs">
									Toggle to mark this hall as available or unavailable for
									bookings
								</p>
							</div>
							<Switch
								checked={form.isAvailable}
								onCheckedChange={(v) =>
									setForm((p) => ({ ...p, isAvailable: v }))
								}
							/>
						</div>
						<div className="space-y-1.5">
							<Label>Hall Name</Label>
							<Input
								onChange={(e) =>
									setForm((p) => ({ ...p, name: e.target.value }))
								}
								required
								value={form.name}
							/>
						</div>
						<div className="space-y-1.5">
							<Label>Description</Label>
							<Textarea
								onChange={(e) =>
									setForm((p) => ({ ...p, description: e.target.value }))
								}
								rows={3}
								value={form.description}
							/>
						</div>
						<div className="grid grid-cols-2 gap-3">
							<div className="space-y-1.5">
								<Label>Hall Type</Label>
								<Select
									onValueChange={(v) =>
										setForm((p) => ({
											...p,
											hallType: v as "small" | "medium" | "large" | "luxury",
										}))
									}
									value={form.hallType}
								>
									<SelectTrigger>
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="small">Small</SelectItem>
										<SelectItem value="medium">Medium</SelectItem>
										<SelectItem value="large">Large</SelectItem>
										<SelectItem value="luxury">Luxury</SelectItem>
									</SelectContent>
								</Select>
							</div>
							<div className="space-y-1.5">
								<Label>Capacity</Label>
								<Input
									min={1}
									onChange={(e) =>
										setForm((p) => ({ ...p, capacity: e.target.value }))
									}
									required
									type="number"
									value={form.capacity}
								/>
							</div>
						</div>
					</CardContent>
				</Card>

				<Card className="border-black/[0.07]">
					<CardHeader>
						<CardTitle className="text-[#0d1f3c] text-sm">Pricing</CardTitle>
					</CardHeader>
					<CardContent className="grid grid-cols-2 gap-4">
						<div className="space-y-1.5">
							<Label>Price Per Hour (₹)</Label>
							<Input
								min={0}
								onChange={(e) =>
									setForm((p) => ({ ...p, pricePerHour: e.target.value }))
								}
								required
								type="number"
								value={form.pricePerHour}
							/>
						</div>
						<div className="space-y-1.5">
							<Label>Price Per Day (₹)</Label>
							<Input
								min={0}
								onChange={(e) =>
									setForm((p) => ({ ...p, pricePerDay: e.target.value }))
								}
								type="number"
								value={form.pricePerDay}
							/>
						</div>
					</CardContent>
				</Card>

				<Card className="border-black/[0.07]">
					<CardHeader>
						<CardTitle className="text-[#0d1f3c] text-sm">Location</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4">
						<div className="space-y-1.5">
							<Label>City / Area</Label>
							<Input
								onChange={(e) =>
									setForm((p) => ({ ...p, location: e.target.value }))
								}
								required
								value={form.location}
							/>
						</div>
						<div className="space-y-1.5">
							<Label>Full Address</Label>
							<Input
								onChange={(e) =>
									setForm((p) => ({ ...p, address: e.target.value }))
								}
								value={form.address}
							/>
						</div>
					</CardContent>
				</Card>

				<Card className="border-black/[0.07]">
					<CardHeader>
						<CardTitle className="text-[#0d1f3c] text-sm">
							Facilities & Amenities
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="flex flex-wrap gap-2">
							{FACILITY_OPTIONS.map((f) => (
								<button
									className={`rounded-full border px-3 py-1.5 font-medium text-xs transition ${form.facilities.includes(f) ? "border-[#1a2f5e] bg-[#1a2f5e] text-white" : "border-black/10 bg-white text-[#555] hover:border-[#1a2f5e]"}`}
									key={f}
									onClick={() => toggleFacility(f)}
									type="button"
								>
									{f}
								</button>
							))}
						</div>
					</CardContent>
				</Card>

				<Button
					className="h-12 w-full bg-[#1a2f5e] font-bold text-white hover:bg-[#243d7a]"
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
		</div>
	);
}
