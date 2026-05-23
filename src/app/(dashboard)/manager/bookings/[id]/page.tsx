"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { format } from "date-fns";
import { api } from "@/trpc/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { CheckCircle, XCircle, CheckSquare, MessageSquare, Loader2, UserPlus } from "lucide-react";

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-700",
  approved: "bg-green-100 text-green-700",
  rejected: "bg-red-100 text-red-700",
  cancelled: "bg-gray-100 text-gray-600",
  completed: "bg-blue-100 text-blue-700",
};

const TASK_STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-700",
  in_progress: "bg-blue-100 text-blue-700",
  completed: "bg-green-100 text-green-700",
};

export default function ManagerBookingDetailPage() {
  const params = useParams();
  const bookingId = params.id as string;
  const utils = api.useUtils();

  const [rejectReason, setRejectReason] = useState("");
  const [rejectOpen, setRejectOpen] = useState(false);
  const [taskOpen, setTaskOpen] = useState(false);
  const [taskForm, setTaskForm] = useState({
    assignedTo: "",
    title: "",
    description: "",
    setupType: "banquet" as "banquet" | "theatre" | "classroom" | "cocktail" | "custom",
    priority: "medium" as "low" | "medium" | "high" | "urgent",
    dueDate: "",
  });

  const { data: booking, isLoading } = api.booking.getById.useQuery({ id: bookingId });
  const { data: staffList } = api.profile.listStaff.useQuery();

  // FIX: all hooks called unconditionally at top level
  const updateStatus = api.booking.updateStatus.useMutation({
    onSuccess: () => {
      toast.success("Status updated");
      void utils.booking.getById.invalidate({ id: bookingId });
      setRejectOpen(false);
    },
    onError: (e) => toast.error(e.message),
  });

  const completeBooking = api.booking.complete.useMutation({
    onSuccess: () => {
      toast.success("Booking marked complete");
      void utils.booking.getById.invalidate({ id: bookingId });
    },
    onError: (e) => toast.error(e.message),
  });

  const createTask = api.task.create.useMutation({
    onSuccess: () => {
      toast.success("Task assigned!");
      setTaskOpen(false);
      void utils.booking.getById.invalidate({ id: bookingId });
    },
    onError: (e) => toast.error(e.message),
  });

  // FIX: confirmSchedule hoisted to top level — was previously called inside onClick
  const confirmSchedule = api.schedule.confirm.useMutation({
    onSuccess: () => {
      toast.success("Schedule confirmed!");
      void utils.booking.getById.invalidate({ id: bookingId });
    },
    onError: (e) => toast.error(e.message),
  });

  if (isLoading) return (
    <div className="p-6 space-y-4">
      {[1, 2, 3].map((i) => <Skeleton key={i} className="h-32 rounded-xl" />)}
    </div>
  );

  if (!booking) return (
    <div className="p-6 text-center text-muted-foreground">Booking not found.</div>
  );

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-3 flex-wrap">
        <Button asChild variant="ghost" size="sm" className="text-muted-foreground">
          <Link href="/manager/bookings">← Back</Link>
        </Button>
        <h1 className="text-xl font-bold text-[#0d1f3c]">{booking.bookingRef}</h1>
        <Badge className={STATUS_COLORS[booking.status] ?? ""}>{booking.status}</Badge>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-5">

          {/* Booking Info */}
          <Card className="border-black/[0.07]">
            <CardHeader><CardTitle className="text-[#0d1f3c] text-base">Booking Details</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-2 gap-4 text-sm">
              <div><p className="text-xs text-muted-foreground">Customer</p><p className="font-semibold">{booking.customer?.name}</p></div>
              <div><p className="text-xs text-muted-foreground">Email</p><p className="font-semibold">{booking.customer?.email}</p></div>
              <div><p className="text-xs text-muted-foreground">Phone</p><p className="font-semibold">{booking.customer?.phone ?? "—"}</p></div>
              <div><p className="text-xs text-muted-foreground">Hall</p><p className="font-semibold">{booking.hall?.name}</p></div>
              <div><p className="text-xs text-muted-foreground">Event Type</p><p className="font-semibold capitalize">{booking.eventType}</p></div>
              <div><p className="text-xs text-muted-foreground">Event Name</p><p className="font-semibold">{booking.eventName ?? "—"}</p></div>
              <div>
                <p className="text-xs text-muted-foreground">Start</p>
                <p className="font-semibold">{booking.startDate ? format(new Date(booking.startDate), "dd MMM yyyy, hh:mm a") : "—"}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">End</p>
                <p className="font-semibold">{booking.endDate ? format(new Date(booking.endDate), "dd MMM yyyy, hh:mm a") : "—"}</p>
              </div>
              <div><p className="text-xs text-muted-foreground">Guests</p><p className="font-semibold">{booking.guestCount ?? "—"}</p></div>
              <div>
                <p className="text-xs text-muted-foreground">Total Amount</p>
                <p className="font-bold text-[#1a2f5e]">₹{Number(booking.totalAmount).toLocaleString()}</p>
              </div>
              {booking.specialRequests && (
                <div className="col-span-2">
                  <p className="text-xs text-muted-foreground">Special Requests</p>
                  <p className="font-semibold">{booking.specialRequests}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Event Schedules */}
          {(booking.schedule?.length ?? 0) > 0 && (
            <Card className="border-black/[0.07]">
              <CardHeader><CardTitle className="text-[#0d1f3c] text-base">Event Schedules</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                {booking.schedule?.map((s) => (
                  <div key={s.id} className="rounded-lg border border-black/[0.07] p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-semibold capitalize text-[#0d1f3c]">
                        {s.eventType} · {s.setupType} · {s.priority}
                      </span>
                      <Badge className={s.isConfirmed ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}>
                        {s.isConfirmed ? "Confirmed" : "Pending Confirmation"}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {s.scheduledStart ? format(new Date(s.scheduledStart), "dd MMM yyyy, hh:mm a") : ""} →{" "}
                      {s.scheduledEnd ? format(new Date(s.scheduledEnd), "hh:mm a") : ""}
                    </p>
                    {s.notes && <p className="text-xs text-muted-foreground mt-1">Note: {s.notes}</p>}
                    {/* FIX: confirmSchedule used from top-level hook, not inline */}
                    {!s.isConfirmed && (
                      <Button
                        size="sm"
                        className="mt-2 bg-green-600 text-white hover:bg-green-700"
                        disabled={confirmSchedule.isPending}
                        onClick={() => confirmSchedule.mutate({ id: s.id })}
                      >
                        Confirm Schedule
                      </Button>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Staff Tasks */}
          <Card className="border-black/[0.07]">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-[#0d1f3c] text-base">Staff Tasks</CardTitle>
              <Dialog open={taskOpen} onOpenChange={setTaskOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" className="bg-[#1a2f5e] text-white">
                    <UserPlus className="mr-1.5 h-3.5 w-3.5" />Assign Task
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md">
                  <DialogHeader><DialogTitle>Assign Task to Staff</DialogTitle></DialogHeader>
                  <div className="space-y-4 mt-2">
                    <div className="space-y-1.5">
                      <Label>Assign To</Label>
                      <Select
                        value={taskForm.assignedTo}
                        onValueChange={(v) => setTaskForm((p) => ({ ...p, assignedTo: v }))}
                      >
                        <SelectTrigger><SelectValue placeholder="Select staff member" /></SelectTrigger>
                        <SelectContent>
                          {staffList?.map((s) => (
                            <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label>Task Title</Label>
                      <Input
                        placeholder="e.g. Setup stage and lighting"
                        value={taskForm.title}
                        onChange={(e) => setTaskForm((p) => ({ ...p, title: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Description</Label>
                      <Textarea
                        rows={2}
                        placeholder="Task details..."
                        value={taskForm.description}
                        onChange={(e) => setTaskForm((p) => ({ ...p, description: e.target.value }))}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <Label>Setup Type</Label>
                        <Select
                          value={taskForm.setupType}
                          onValueChange={(v) => setTaskForm((p) => ({ ...p, setupType: v as typeof taskForm.setupType }))}
                        >
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            {["banquet", "theatre", "classroom", "cocktail", "custom"].map((t) => (
                              <SelectItem key={t} value={t} className="capitalize">{t}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-1.5">
                        <Label>Priority</Label>
                        <Select
                          value={taskForm.priority}
                          onValueChange={(v) => setTaskForm((p) => ({ ...p, priority: v as typeof taskForm.priority }))}
                        >
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            {["low", "medium", "high", "urgent"].map((p) => (
                              <SelectItem key={p} value={p} className="capitalize">{p}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <Label>Due Date</Label>
                      <Input
                        type="datetime-local"
                        value={taskForm.dueDate}
                        onChange={(e) => setTaskForm((p) => ({ ...p, dueDate: e.target.value }))}
                      />
                    </div>
                    <Button
                      type="button"
                      className="w-full bg-[#1a2f5e] text-white"
                      disabled={!taskForm.assignedTo || !taskForm.title || createTask.isPending}
                      onClick={() =>
                        createTask.mutate({
                          bookingId,
                          assignedTo: taskForm.assignedTo,
                          title: taskForm.title,
                          description: taskForm.description,
                          setupType: taskForm.setupType,
                          priority: taskForm.priority,
                          dueDate: taskForm.dueDate ? new Date(taskForm.dueDate) : undefined,
                        })
                      }
                    >
                      {createTask.isPending ? (
                        <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Assigning...</>
                      ) : (
                        "Assign Task"
                      )}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent>
              {(booking.tasks?.length ?? 0) === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">No tasks assigned yet.</p>
              ) : (
                <div className="space-y-3">
                  {booking.tasks?.map((t) => (
                    <div key={t.id} className="rounded-lg border border-black/[0.07] p-3">
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-sm font-semibold text-[#0d1f3c]">{t.title}</p>
                        <Badge className={TASK_STATUS_COLORS[t.status] ?? ""}>
                          {t.status.replace("_", " ")}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">Assigned to: {t.assignedTo?.name}</p>
                      {t.dueDate && (
                        <p className="text-xs text-muted-foreground">
                          Due: {format(new Date(t.dueDate), "dd MMM yyyy, hh:mm a")}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Payment History */}
          {(booking.payments?.length ?? 0) > 0 && (
            <Card className="border-black/[0.07]">
              <CardHeader><CardTitle className="text-[#0d1f3c] text-base">Payment History</CardTitle></CardHeader>
              <CardContent className="space-y-2">
                {booking.payments?.map((p) => (
                  <div key={p.id} className="flex items-center justify-between rounded-lg bg-[#f7f8fc] px-4 py-3">
                    <div>
                      <p className="text-sm font-semibold text-[#0d1f3c]">{p.paymentRef}</p>
                      <p className="text-xs text-muted-foreground capitalize">
                        {p.paymentType} · {p.method} · {p.paidAt ? format(new Date(p.paidAt), "dd MMM yyyy") : "—"}
                      </p>
                    </div>
                    <p className="font-bold text-[#1a2f5e]">₹{Number(p.amount).toLocaleString()}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Actions Sidebar */}
        <div className="space-y-4">
          <Card className="border-black/[0.07]">
            <CardHeader><CardTitle className="text-sm text-[#0d1f3c]">Actions</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {booking.status === "pending" && (
                <>
                  <Button
                    className="w-full bg-green-600 hover:bg-green-700 text-white"
                    disabled={updateStatus.isPending}
                    onClick={() => updateStatus.mutate({ id: bookingId, status: "approved" })}
                  >
                    <CheckCircle className="mr-2 h-4 w-4" />Approve Booking
                  </Button>
                  <Dialog open={rejectOpen} onOpenChange={setRejectOpen}>
                    <DialogTrigger asChild>
                      <Button variant="outline" className="w-full border-red-200 text-red-600 hover:bg-red-50">
                        <XCircle className="mr-2 h-4 w-4" />Reject Booking
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader><DialogTitle>Reject Booking {booking.bookingRef}</DialogTitle></DialogHeader>
                      <div className="space-y-3">
                        <Label>Reason for rejection</Label>
                        <Input
                          placeholder="Enter reason..."
                          value={rejectReason}
                          onChange={(e) => setRejectReason(e.target.value)}
                        />
                        <div className="flex gap-2 justify-end">
                          <Button variant="outline" onClick={() => setRejectOpen(false)}>Cancel</Button>
                          <Button
                            className="bg-red-600 text-white"
                            onClick={() => updateStatus.mutate({ id: bookingId, status: "rejected", rejectionReason: rejectReason })}
                          >
                            Confirm Reject
                          </Button>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                </>
              )}
              {booking.status === "approved" && (
                <Button
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                  disabled={completeBooking.isPending}
                  onClick={() => completeBooking.mutate({ id: bookingId })}
                >
                  <CheckSquare className="mr-2 h-4 w-4" />Mark as Completed
                </Button>
              )}
              <Button asChild variant="outline" className="w-full border-[#1a2f5e]/20 text-[#1a2f5e]">
                <Link href={`/manager/messages?bookingId=${bookingId}`}>
                  <MessageSquare className="mr-2 h-4 w-4" />Message Customer
                </Link>
              </Button>
            </CardContent>
          </Card>

          {/* Payment Status */}
          <Card className="border-black/[0.07]">
            <CardHeader><CardTitle className="text-sm text-[#0d1f3c]">Payment Status</CardTitle></CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total</span>
                <span className="font-bold">₹{Number(booking.totalAmount).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Paid</span>
                <span className="font-bold text-green-600">
                  ₹{(booking.payments?.reduce((s, p) => s + Number(p.amount), 0) ?? 0).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Status</span>
                <Badge className={booking.paymentStatus === "fully_paid" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}>
                  {booking.paymentStatus.replace("_", " ")}
                </Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}