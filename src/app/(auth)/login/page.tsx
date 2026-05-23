"use client";

import { Eye, EyeOff, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/server/better-auth/client";

export default function LoginPage() {
	const router = useRouter();
	const [loading, setLoading] = useState(false);
	const [showPassword, setShowPassword] = useState(false);
	const [rememberMe, setRememberMe] = useState(false);
	const [form, setForm] = useState({ email: "", password: "" });

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setLoading(true);
		try {
			const result = await authClient.signIn.email({
				email: form.email,
				password: form.password,
				rememberMe,
			});
			if (result.error) {
				toast.error(result.error.message ?? "Invalid credentials");
				return;
			}
			const role = (result.data?.user as { role?: string })?.role ?? "customer";
			toast.success("Welcome back!");
			router.push(getDashboardPath(role));
		} catch {
			toast.error("Login failed. Please check your credentials.");
		} finally {
			setLoading(false);
		}
	};

	return (
		<Card className="border-black/[0.07] shadow-lg">
			<CardHeader className="pb-4 text-center">
				<CardTitle className="font-bold text-2xl text-[#0d1f3c]">
					Welcome back
				</CardTitle>
				<CardDescription>Sign in to your Venuify account</CardDescription>
			</CardHeader>
			<CardContent>
				<form className="space-y-4" onSubmit={handleSubmit}>
					<div className="space-y-2">
						<Label htmlFor="email">Email Address</Label>
						<Input
							id="email"
							onChange={(e) =>
								setForm((p) => ({ ...p, email: e.target.value }))
							}
							placeholder="you@example.com"
							required
							type="email"
							value={form.email}
						/>
					</div>

					{/* Show/Hide password - PRD requirement */}
					<div className="space-y-2">
						<div className="flex items-center justify-between">
							<Label htmlFor="password">Password</Label>
							<Link
								className="text-[#1a2f5e] text-xs hover:underline"
								href="/forgot-password"
							>
								Forgot password?
							</Link>
						</div>
						<div className="relative">
							<Input
								className="pr-10"
								id="password"
								onChange={(e) =>
									setForm((p) => ({ ...p, password: e.target.value }))
								}
								placeholder="Enter your password"
								required
								type={showPassword ? "text" : "password"}
								value={form.password}
							/>
							<button
								className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground hover:text-foreground"
								onClick={() => setShowPassword((p) => !p)}
								type="button"
							>
								{showPassword ? (
									<EyeOff className="h-4 w-4" />
								) : (
									<Eye className="h-4 w-4" />
								)}
							</button>
						</div>
					</div>

					{/* Remember Me - PRD requirement */}
					<div className="flex items-center gap-2">
						<Checkbox
							checked={rememberMe}
							id="rememberMe"
							onCheckedChange={(v) => setRememberMe(v as boolean)}
						/>
						<Label
							className="cursor-pointer font-normal text-sm"
							htmlFor="rememberMe"
						>
							Remember me
						</Label>
					</div>

					<Button
						className="w-full bg-[#1a2f5e] text-white hover:bg-[#243d7a]"
						disabled={loading}
						type="submit"
					>
						{loading ? (
							<>
								<Loader2 className="mr-2 h-4 w-4 animate-spin" /> Signing in...
							</>
						) : (
							"Sign In"
						)}
					</Button>
				</form>

				<p className="mt-6 text-center text-muted-foreground text-sm">
					Don&apos;t have an account?{" "}
					<Link
						className="font-semibold text-[#1a2f5e] hover:underline"
						href="/register"
					>
						Create one
					</Link>
				</p>
			</CardContent>
		</Card>
	);
}

function getDashboardPath(role: string) {
	switch (role) {
		case "hall_manager":
			return "/manager/dashboard";
		case "staff":
			return "/staff/dashboard";
		case "admin":
			return "/admin/dashboard";
		default:
			return "/customer/dashboard";
	}
}
