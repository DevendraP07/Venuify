"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Loader2, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { authClient } from "@/server/better-auth/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      // FIX: use requestPasswordReset (correct BetterAuth method)
      await authClient.requestPasswordReset({
        email,
        redirectTo: "/reset-password",
      });
      setSent(true);
      toast.success("Password reset link sent to your email");
    } catch {
      toast.error("Failed to send reset link. Check your email address.");
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <Card className="shadow-lg border-black/[0.07]">
        <CardHeader className="text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-2xl">
            ✉️
          </div>
          <CardTitle className="text-2xl font-bold text-[#0d1f3c]">Check your email</CardTitle>
          <CardDescription>
            We sent a password reset link to <strong>{email}</strong>. The link expires in 1 hour.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild className="w-full bg-[#1a2f5e] hover:bg-[#243d7a] text-white">
            <Link href="/login">Back to login</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-lg border-black/[0.07]">
      <CardHeader className="text-center pb-4">
        <CardTitle className="text-2xl font-bold text-[#0d1f3c]">Forgot password?</CardTitle>
        <CardDescription>Enter your email and we&apos;ll send a reset link</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email Address</Label>
            <Input
              id="email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <Button
            type="submit"
            className="w-full bg-[#1a2f5e] hover:bg-[#243d7a] text-white"
            disabled={loading}
          >
            {loading ? (
              <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Sending...</>
            ) : (
              "Send Reset Link"
            )}
          </Button>
        </form>
        <div className="mt-4 text-center">
          <Link
            href="/login"
            className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-[#1a2f5e]"
          >
            <ArrowLeft className="h-3 w-3" /> Back to login
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}