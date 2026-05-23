"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { api } from "@/trpc/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Loader2, CreditCard, Smartphone, Banknote, Globe, ShieldCheck } from "lucide-react";

const PAYMENT_METHODS = [
  { value: "card", label: "Credit / Debit Card", icon: CreditCard },
  { value: "upi", label: "UPI", icon: Smartphone },
  { value: "cash", label: "Cash", icon: Banknote },
  { value: "online", label: "Net Banking", icon: Globe },
];

export default function NewPaymentPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const bookingId = searchParams.get("bookingId") ?? "";

  const [method, setMethod] = useState("card");
  const [paymentType, setPaymentType] = useState<"advance" | "full">("full");
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    cardHolder: "", cardNumber: "", cardExpiry: "", cardCvv: "",
    upiId: "", remarks: "",
  });

  const { data: booking } = api.booking.getById.useQuery(
    { id: bookingId },
    { enabled: !!bookingId },
  );
  const createPayment = api.payment.create.useMutation();

  const advanceAmount = booking ? (Number(booking.totalAmount) * 0.3).toFixed(2) : "0";
  const payAmount = paymentType === "advance" ? advanceAmount : (booking?.totalAmount ?? "0");

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const result = await createPayment.mutateAsync({
        bookingId,
        amount: String(payAmount),
        paymentType,
        method: method as "cash" | "card" | "upi" | "online",
        cardHolderName: method === "card" ? form.cardHolder : undefined,
        cardLastFour: method === "card" ? form.cardNumber.slice(-4) : undefined,
        upiId: method === "upi" ? form.upiId : undefined,
        remarks: form.remarks,
      });

      // FIX: guard result before accessing properties
      if (!result) {
        toast.error("Payment failed. Please try again.");
        return;
      }

      toast.success(`Payment ${result.paymentRef} successful!`);
      router.push(`/customer/payments/${result.id}`);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Payment failed");
    } finally {
      setLoading(false);
    }
  };

  if (!bookingId) return (
    <div className="p-6 text-center text-muted-foreground">No booking selected.</div>
  );

  return (
    <div className="p-6 space-y-6 max-w-2xl mx-auto">
      <div className="flex items-center gap-3">
        <Button asChild variant="ghost" size="sm" className="text-muted-foreground">
          <Link href="/customer/bookings">← Back</Link>
        </Button>
        <h1 className="text-2xl font-bold text-[#0d1f3c]">Make Payment</h1>
      </div>

      {booking && (
        <Card className="border-[#1a2f5e]/20 bg-[#f7f8fc]">
          <CardContent className="p-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <p className="text-xs text-muted-foreground">Booking</p>
                <p className="font-bold text-[#0d1f3c]">{booking.bookingRef} · {booking.hall?.name}</p>
                <p className="text-xs text-muted-foreground capitalize">
                  {booking.eventType}{booking.eventName ? ` · ${booking.eventName}` : ""}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-muted-foreground">Total Amount</p>
                <p className="text-xl font-extrabold text-[#1a2f5e]">
                  ₹{Number(booking.totalAmount).toLocaleString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <form onSubmit={handlePay} className="space-y-5">
        {/* Payment Type */}
        <Card className="border-black/[0.07]">
          <CardHeader><CardTitle className="text-sm text-[#0d1f3c]">Payment Type</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-2 gap-3">
            {[
              { value: "advance", label: "Advance (30%)", amount: `₹${Number(advanceAmount).toLocaleString()}` },
              { value: "full", label: "Full Payment", amount: `₹${Number(booking?.totalAmount ?? 0).toLocaleString()}` },
            ].map((pt) => (
              <button
                type="button"
                key={pt.value}
                onClick={() => setPaymentType(pt.value as "advance" | "full")}
                className={`rounded-xl border-2 p-4 text-left transition ${paymentType === pt.value ? "border-[#1a2f5e] bg-[#1a2f5e]/5" : "border-black/10 hover:border-[#1a2f5e]/30"}`}
              >
                <p className="text-sm font-semibold text-[#0d1f3c]">{pt.label}</p>
                <p className="text-lg font-extrabold text-[#1a2f5e]">{pt.amount}</p>
              </button>
            ))}
          </CardContent>
        </Card>

        {/* Payment Method */}
        <Card className="border-black/[0.07]">
          <CardHeader><CardTitle className="text-sm text-[#0d1f3c]">Payment Method</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-2 gap-3">
            {PAYMENT_METHODS.map((pm) => {
              const Icon = pm.icon;
              return (
                <button
                  type="button"
                  key={pm.value}
                  onClick={() => setMethod(pm.value)}
                  className={`flex items-center gap-3 rounded-xl border-2 p-3 transition ${method === pm.value ? "border-[#1a2f5e] bg-[#1a2f5e]/5" : "border-black/10 hover:border-[#1a2f5e]/30"}`}
                >
                  <Icon className={`h-5 w-5 ${method === pm.value ? "text-[#1a2f5e]" : "text-muted-foreground"}`} />
                  <span className="text-sm font-medium text-[#0d1f3c]">{pm.label}</span>
                </button>
              );
            })}
          </CardContent>
        </Card>

        {/* Card Details */}
        {method === "card" && (
          <Card className="border-black/[0.07]">
            <CardHeader><CardTitle className="text-sm text-[#0d1f3c]">Card Details</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label>Card Holder Name</Label>
                <Input
                  placeholder="Name on card"
                  value={form.cardHolder}
                  onChange={(e) => setForm((p) => ({ ...p, cardHolder: e.target.value }))}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label>Card Number</Label>
                <Input
                  placeholder="1234 5678 9012 3456"
                  maxLength={19}
                  value={form.cardNumber}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      cardNumber: e.target.value.replace(/\D/g, "").replace(/(.{4})/g, "$1 ").trim(),
                    }))
                  }
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Expiry Date</Label>
                  <Input
                    placeholder="MM/YY"
                    maxLength={5}
                    value={form.cardExpiry}
                    onChange={(e) => setForm((p) => ({ ...p, cardExpiry: e.target.value }))}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>CVV</Label>
                  <Input
                    placeholder="•••"
                    maxLength={3}
                    type="password"
                    value={form.cardCvv}
                    onChange={(e) => setForm((p) => ({ ...p, cardCvv: e.target.value }))}
                    required
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {method === "upi" && (
          <Card className="border-black/[0.07]">
            <CardHeader><CardTitle className="text-sm text-[#0d1f3c]">UPI Details</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label>UPI ID</Label>
                <Input
                  placeholder="yourname@upi"
                  value={form.upiId}
                  onChange={(e) => setForm((p) => ({ ...p, upiId: e.target.value }))}
                  required
                />
              </div>
              <div className="rounded-lg bg-blue-50 border border-blue-200 p-3 text-xs text-blue-700">
                Enter your UPI ID and click Pay. A payment request will be simulated.
              </div>
            </CardContent>
          </Card>
        )}

        {method === "cash" && (
          <Card className="border-black/[0.07]">
            <CardContent className="p-4">
              <div className="rounded-lg bg-amber-50 border border-amber-200 p-3 text-sm text-amber-700">
                💵 Cash payment will be collected at the venue. Your booking will be confirmed after cash verification by the hall manager.
              </div>
            </CardContent>
          </Card>
        )}

        {method === "online" && (
          <Card className="border-black/[0.07]">
            <CardHeader><CardTitle className="text-sm text-[#0d1f3c]">Net Banking</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <Select>
                <SelectTrigger><SelectValue placeholder="Select your bank" /></SelectTrigger>
                <SelectContent>
                  {["SBI", "HDFC Bank", "ICICI Bank", "Axis Bank", "Kotak Mahindra", "PNB", "Bank of Baroda"].map((b) => (
                    <SelectItem key={b} value={b}>{b}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>
        )}

        <div className="space-y-1.5">
          <Label>Remarks (optional)</Label>
          <Input
            placeholder="Any notes about this payment"
            value={form.remarks}
            onChange={(e) => setForm((p) => ({ ...p, remarks: e.target.value }))}
          />
        </div>

        {/* Order summary */}
        <Card className="border-[#c9a84c]/30 bg-amber-50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-semibold text-[#0d1f3c]">Payment Summary</p>
              <ShieldCheck className="h-4 w-4 text-green-600" />
            </div>
            <Separator className="my-2" />
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">Amount to Pay ({paymentType})</p>
              <p className="text-xl font-extrabold text-[#1a2f5e]">₹{Number(payAmount).toLocaleString()}</p>
            </div>
          </CardContent>
        </Card>

        <Button
          type="submit"
          className="w-full h-12 bg-[#1a2f5e] hover:bg-[#243d7a] text-white text-base font-bold"
          disabled={loading}
        >
          {loading ? (
            <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Processing...</>
          ) : (
            `Pay ₹${Number(payAmount).toLocaleString()}`
          )}
        </Button>
      </form>
    </div>
  );
}