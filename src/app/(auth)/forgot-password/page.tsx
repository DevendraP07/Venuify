"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Loader2, ArrowLeft, Link2, Copy, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { authClient } from "@/server/better-auth/client";
import { api } from "@/trpc/react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [resetUrl, setResetUrl] = useState("");

  const getResetLink = api.auth.getResetLink.useMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    try {
      // Step 1: tell BetterAuth to generate and store the reset token
      await authClient.requestPasswordReset({
        email,
        redirectTo: "/reset-password",
      });

      // Step 2: fetch the token from DB and build the full URL
      const result = await getResetLink.mutateAsync({ email });
      setResetUrl(result.resetUrl);
      setDialogOpen(true);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to generate reset link";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(resetUrl);
      toast.success("Link copied to clipboard!");
    } catch {
      toast.error("Could not copy. Please copy manually.");
    }
  };

  return (
    <>
      {/* Main Card */}
      <Card className="shadow-lg border-black/[0.07]">
        <CardHeader className="text-center pb-4">
          <CardTitle className="text-2xl font-bold text-[#0d1f3c]">
            Forgot password?
          </CardTitle>
          <CardDescription>
            Enter your registered email to get a reset link
          </CardDescription>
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
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating link...
                </>
              ) : (
                <>
                  <Link2 className="mr-2 h-4 w-4" />
                  Get Reset Link
                </>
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

      {/* Reset Link Popup Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-2xl">
              🔐
            </div>
            <DialogTitle className="text-center text-xl font-bold text-[#0d1f3c]">
              Your Reset Link is Ready
            </DialogTitle>
            <DialogDescription className="text-center text-sm text-muted-foreground">
              Click the button below to go directly to the password reset page.
              This link expires in <strong>1 hour</strong>.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 mt-2">
            {/* Link preview box */}
            <div className="rounded-xl border border-[#1a2f5e]/20 bg-[#f7f8fc] px-4 py-3">
              <p className="text-xs text-muted-foreground mb-1 font-medium">Reset URL</p>
              <p className="text-xs text-[#1a2f5e] break-all font-mono leading-relaxed">
                {resetUrl}
              </p>
            </div>

            {/* Action buttons */}
            <div className="grid grid-cols-2 gap-3">
              <Button
                type="button"
                variant="outline"
                className="border-[#1a2f5e]/20 text-[#1a2f5e]"
                onClick={handleCopy}
              >
                <Copy className="mr-2 h-4 w-4" />
                Copy Link
              </Button>
              <Button
                type="button"
                className="bg-[#1a2f5e] hover:bg-[#243d7a] text-white"
                onClick={() => {
                  setDialogOpen(false);
                  window.location.href = resetUrl;
                }}
              >
                <ExternalLink className="mr-2 h-4 w-4" />
                Reset Password
              </Button>
            </div>

            <p className="text-center text-xs text-muted-foreground pt-1">
              For account:{" "}
              <span className="font-semibold text-[#0d1f3c]">{email}</span>
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}