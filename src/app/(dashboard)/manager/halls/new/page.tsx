"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { api } from "@/trpc/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2 } from "lucide-react";

const FACILITY_OPTIONS = [
  "AC", "WiFi", "Parking", "Catering", "Stage", "Sound System", "Projector",
  "LED Walls", "Generator Backup", "Changing Rooms", "CCTV", "Security",
  "Lift", "Valet Parking", "Outdoor Area",
];

export default function NewHallPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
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
  });

  const createHall = api.hall.create.useMutation();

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
    if (!form.name || !form.capacity || !form.pricePerHour || !form.location) {
      toast.error("Please fill all required fields");
      return;
    }
    setLoading(true);
    try {
      const hall = await createHall.mutateAsync({
        name: form.name,
        description: form.description,
        hallType: form.hallType,
        capacity: parseInt(form.capacity),
        pricePerHour: form.pricePerHour,
        pricePerDay: form.pricePerDay || undefined,
        location: form.location,
        address: form.address,
        facilities: form.facilities,
      });

      // FIX: guard result before accessing id
      if (!hall) {
        toast.error("Failed to create hall. Please try again.");
        return;
      }

      toast.success("Hall created successfully!");
      router.push(`/manager/halls/${hall.id}`);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to create hall");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-2xl">
      <div className="flex items-center gap-3">
        <Button asChild variant="ghost" size="sm" className="text-muted-foreground">
          <Link href="/manager/halls">← Back</Link>
        </Button>
        <h1 className="text-2xl font-bold text-[#0d1f3c]">Add New Hall</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <Card className="border-black/[0.07]">
          <CardHeader><CardTitle className="text-sm text-[#0d1f3c]">Basic Information</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label>Hall Name <span className="text-red-500">*</span></Label>
              <Input
                placeholder="e.g. Grand Crystal Ballroom"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>Description</Label>
              <Textarea
                placeholder="Describe the hall, ambience, features..."
                rows={3}
                value={form.description}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Hall Type <span className="text-red-500">*</span></Label>
                <Select
                  value={form.hallType}
                  onValueChange={(v) => setForm((p) => ({ ...p, hallType: v as "small" | "medium" | "large" | "luxury" }))}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="small">Small</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="large">Large</SelectItem>
                    <SelectItem value="luxury">Luxury</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Capacity (guests) <span className="text-red-500">*</span></Label>
                <Input
                  type="number"
                  min={1}
                  placeholder="e.g. 500"
                  value={form.capacity}
                  onChange={(e) => setForm((p) => ({ ...p, capacity: e.target.value }))}
                  required
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-black/[0.07]">
          <CardHeader><CardTitle className="text-sm text-[#0d1f3c]">Pricing</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Price Per Hour (₹) <span className="text-red-500">*</span></Label>
              <Input
                type="number"
                min={0}
                placeholder="e.g. 5000"
                value={form.pricePerHour}
                onChange={(e) => setForm((p) => ({ ...p, pricePerHour: e.target.value }))}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>Price Per Day (₹)</Label>
              <Input
                type="number"
                min={0}
                placeholder="e.g. 50000"
                value={form.pricePerDay}
                onChange={(e) => setForm((p) => ({ ...p, pricePerDay: e.target.value }))}
              />
            </div>
          </CardContent>
        </Card>

        <Card className="border-black/[0.07]">
          <CardHeader><CardTitle className="text-sm text-[#0d1f3c]">Location</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label>City / Area <span className="text-red-500">*</span></Label>
              <Input
                placeholder="e.g. Bengaluru, Indiranagar"
                value={form.location}
                onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>Full Address</Label>
              <Input
                placeholder="Street address"
                value={form.address}
                onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
              />
            </div>
          </CardContent>
        </Card>

        <Card className="border-black/[0.07]">
          <CardHeader><CardTitle className="text-sm text-[#0d1f3c]">Facilities & Amenities</CardTitle></CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {FACILITY_OPTIONS.map((f) => (
                // FIX: type="button"
                <button
                  type="button"
                  key={f}
                  onClick={() => toggleFacility(f)}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium border transition ${form.facilities.includes(f) ? "bg-[#1a2f5e] text-white border-[#1a2f5e]" : "bg-white text-[#555] border-black/10 hover:border-[#1a2f5e]"}`}
                >
                  {f}
                </button>
              ))}
            </div>
            {form.facilities.length > 0 && (
              <p className="text-xs text-muted-foreground mt-3">Selected: {form.facilities.join(", ")}</p>
            )}
          </CardContent>
        </Card>

        <Button
          type="submit"
          className="w-full h-12 bg-[#1a2f5e] hover:bg-[#243d7a] text-white font-bold text-base"
          disabled={loading}
        >
          {loading ? (
            <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Creating Hall...</>
          ) : (
            "Create Hall"
          )}
        </Button>
      </form>
    </div>
  );
}