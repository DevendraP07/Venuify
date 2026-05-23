import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function LandingPage() {
	const navLinks = [
		{ label: "How it works", href: "#how" },
		{ label: "Features", href: "#features" },
		{ label: "For Venues", href: "#roles" },
	];

	return (
		<div className="min-h-screen bg-white font-sans">
			{/* NAV */}
			<nav className="sticky top-0 z-50 border-black/[0.06] border-b bg-white/95 backdrop-blur-md">
				<div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
					<Link className="flex items-center gap-2.5" href="/">
						<div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1a2f5e] font-bold text-sm text-white">
							V
						</div>
						<span className="font-bold text-[#1a2f5e] text-lg">Venuify</span>
					</Link>
					<ul className="hidden items-center gap-8 md:flex">
						{navLinks.map((item) => (
							<li key={item.label}>
								<a
									className="font-medium text-[#555] text-sm transition hover:text-[#1a2f5e]"
									href={item.href}
								>
									{item.label}
								</a>
							</li>
						))}
					</ul>
					<div className="flex items-center gap-2.5">
						<Button
							asChild
							className="border-black/10 text-[#1a2f5e]"
							size="sm"
							variant="outline"
						>
							<Link href="/login">Log in</Link>
						</Button>
						<Button
							asChild
							className="bg-[#1a2f5e] text-white hover:bg-[#243d7a]"
							size="sm"
						>
							<Link href="/register">Get Started</Link>
						</Button>
					</div>
				</div>
			</nav>

			{/* HERO */}
			<section className="relative overflow-hidden bg-[#f7f8fc]">
				<div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(26,47,94,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(26,47,94,0.04)_1px,transparent_1px)] bg-[size:40px_40px]" />
				<div className="relative mx-auto max-w-7xl px-6 py-20 md:py-28">
					<div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
						<div className="max-w-xl">
							<div className="mb-5 inline-flex items-center gap-2 rounded-full bg-[#1a2f5e]/8 px-4 py-1.5 font-semibold text-[#1a2f5e] text-xs">
								<span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#c9a84c]" />
								Trusted by 2,000+ event planners across India
							</div>
							<h1 className="mb-6 font-extrabold text-[#0d1f3c] text-[3.25rem] leading-[1.1] tracking-tight md:text-[4rem]">
								Book the perfect
								<br />
								<span className="text-[#c9a84c]">event hall.</span>
							</h1>
							<p className="mb-8 text-[#555] text-lg leading-relaxed">
								Venuify connects customers with premium event halls for
								weddings, conferences, birthdays, and more — with real-time
								availability, instant booking, and seamless event coordination.
							</p>
							<div className="flex flex-wrap gap-3">
								<Button
									asChild
									className="bg-[#1a2f5e] px-8 text-white hover:bg-[#243d7a]"
									size="lg"
								>
									<Link href="/register">Book a Hall</Link>
								</Button>
								<Button
									asChild
									className="border-black/15 px-8 text-[#1a2f5e]"
									size="lg"
									variant="outline"
								>
									<a href="#how">See how it works →</a>
								</Button>
							</div>
							<div className="mt-10 flex flex-wrap gap-6 text-[#777] text-sm">
								{[
									"No hidden charges",
									"Instant confirmation",
									"24/7 support",
								].map((t) => (
									<span className="flex items-center gap-1.5" key={t}>
										<span className="text-green-500">✓</span> {t}
									</span>
								))}
							</div>
						</div>

						{/* Dashboard Preview */}
						<div className="relative lg:pl-8">
							<div className="rounded-2xl border border-black/[0.08] bg-white shadow-2xl shadow-[#1a2f5e]/10">
								<div className="flex items-center gap-2 border-black/[0.06] border-b px-5 py-3.5">
									<span className="h-3 w-3 rounded-full bg-red-400" />
									<span className="h-3 w-3 rounded-full bg-yellow-400" />
									<span className="h-3 w-3 rounded-full bg-green-400" />
									<span className="ml-4 rounded-md bg-[#f0f2f8] px-3 py-1 text-[#888] text-[11px]">
										venuify.app/dashboard
									</span>
								</div>
								<div className="p-5">
									<div className="mb-5 flex items-center justify-between">
										<div>
											<p className="font-bold text-[#0d1f3c] text-sm">
												Good morning, Priya 👋
											</p>
											<p className="text-[#888] text-xs">
												Your upcoming events this week
											</p>
										</div>
										<div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1a2f5e] font-bold text-white text-xs">
											P
										</div>
									</div>
									<div className="mb-5 grid grid-cols-3 gap-3">
										{[
											{
												label: "My Bookings",
												value: "4",
												color: "text-[#1a2f5e]",
												bg: "bg-blue-50",
											},
											{
												label: "Upcoming",
												value: "2",
												color: "text-[#c9a84c]",
												bg: "bg-amber-50",
											},
											{
												label: "Completed",
												value: "12",
												color: "text-green-700",
												bg: "bg-green-50",
											},
										].map((s) => (
											<div className={`rounded-xl ${s.bg} p-3`} key={s.label}>
												<p className="font-medium text-[#666] text-[10px]">
													{s.label}
												</p>
												<p className={`mt-1 font-extrabold text-xl ${s.color}`}>
													{s.value}
												</p>
											</div>
										))}
									</div>
									<p className="mb-2.5 font-bold text-[#0d1f3c] text-xs">
										Recent Bookings
									</p>
									<div className="space-y-2">
										{[
											{
												ref: "BK-A1B2",
												hall: "Grand Ballroom",
												event: "Wedding",
												status: "Approved",
												bg: "bg-green-100 text-green-700",
											},
											{
												ref: "BK-C3D4",
												hall: "Crystal Hall",
												event: "Birthday",
												status: "Pending",
												bg: "bg-yellow-100 text-yellow-700",
											},
											{
												ref: "BK-E5F6",
												hall: "Summit Suite",
												event: "Conference",
												status: "Completed",
												bg: "bg-blue-100 text-blue-700",
											},
										].map((b) => (
											<div
												className="flex items-center justify-between rounded-lg bg-[#f7f8fc] px-3 py-2"
												key={b.ref}
											>
												<div>
													<p className="font-semibold text-[#0d1f3c] text-[11px]">
														{b.ref} · {b.hall}
													</p>
													<p className="text-[#888] text-[10px]">{b.event}</p>
												</div>
												<span
													className={`rounded-full px-2 py-0.5 font-semibold text-[9px] ${b.bg}`}
												>
													{b.status}
												</span>
											</div>
										))}
									</div>
								</div>
							</div>
							<div className="absolute top-16 -right-3 z-10 w-52 rounded-xl border border-black/[0.07] bg-white p-3 shadow-lg">
								<div className="flex items-start gap-2">
									<div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-green-100 font-bold text-[10px] text-green-700">
										✓
									</div>
									<div>
										<p className="font-semibold text-[#0d1f3c] text-[11px]">
											Booking Approved!
										</p>
										<p className="text-[#888] text-[10px]">
											Grand Ballroom · BK-A1B2
										</p>
										<p className="mt-1 text-[#aaa] text-[9px]">2 minutes ago</p>
									</div>
								</div>
							</div>
						</div>
					</div>
				</div>
			</section>

			{/* HOW IT WORKS */}
			<section className="mx-auto max-w-7xl px-6 py-24" id="how">
				<div className="mb-14 text-center">
					<p className="mb-3 font-semibold text-[#c9a84c] text-xs uppercase tracking-widest">
						How it works
					</p>
					<h2 className="font-extrabold text-4xl text-[#0d1f3c]">
						From search to celebration in 4 steps
					</h2>
					<p className="mx-auto mt-4 max-w-lg text-[#666] text-base">
						Venuify makes hall booking effortless for every type of event.
					</p>
				</div>
				<div className="relative grid grid-cols-1 gap-0 md:grid-cols-4">
					<div className="absolute top-10 right-0 left-0 hidden h-px bg-gradient-to-r from-transparent via-[#1a2f5e]/20 to-transparent md:block" />
					{[
						{
							num: "1",
							icon: "🔍",
							title: "Search & Browse",
							desc: "Find available halls by location, capacity, type and date. View photos, pricing, and facilities.",
						},
						{
							num: "2",
							icon: "📅",
							title: "Book & Schedule",
							desc: "Select your date, event type, and required services. Submit your booking request instantly.",
						},
						{
							num: "3",
							icon: "✅",
							title: "Get Approved",
							desc: "Hall manager reviews and approves your booking. You get instant notification.",
						},
						{
							num: "4",
							icon: "💳",
							title: "Pay & Celebrate",
							desc: "Make advance or full payment securely. Download your receipt and enjoy your event!",
						},
					].map((s) => (
						<div
							className="relative flex flex-col items-center px-6 text-center"
							key={s.num}
						>
							<div className="relative z-10 mb-5 flex h-20 w-20 flex-col items-center justify-center rounded-2xl border-2 border-[#1a2f5e]/15 bg-white text-3xl shadow-md">
								{s.icon}
								<span className="absolute -top-2.5 -right-2.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#1a2f5e] font-bold text-[10px] text-white">
									{s.num}
								</span>
							</div>
							<h3 className="mb-2 font-bold text-[#0d1f3c] text-sm">
								{s.title}
							</h3>
							<p className="text-[#666] text-sm leading-relaxed">{s.desc}</p>
						</div>
					))}
				</div>
			</section>

			{/* FEATURES */}
			<section className="bg-[#f7f8fc] py-24" id="features">
				<div className="mx-auto max-w-7xl px-6">
					<div className="mb-14 text-center">
						<p className="mb-3 font-semibold text-[#c9a84c] text-xs uppercase tracking-widest">
							Features
						</p>
						<h2 className="font-extrabold text-4xl text-[#0d1f3c]">
							Everything you need for event management
						</h2>
					</div>
					<div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
						{[
							{
								icon: "🏛️",
								title: "Hall Search & Booking",
								desc: "Search halls by location, capacity, type. Real-time availability calendar. Instant booking confirmation.",
								tag: "Customer",
								tagColor: "bg-blue-100 text-blue-700",
							},
							{
								icon: "📋",
								title: "Event Scheduling",
								desc: "Schedule weddings, birthdays, conferences and more. Select services, setup type, and manage timelines.",
								tag: "Customer",
								tagColor: "bg-blue-100 text-blue-700",
							},
							{
								icon: "💰",
								title: "Dummy Payment Gateway",
								desc: "Pay via Cash, Card, UPI or Online. Advance or full payment. Download PDF receipts instantly.",
								tag: "Payments",
								tagColor: "bg-amber-100 text-amber-700",
							},
							{
								icon: "🏢",
								title: "Hall Management",
								desc: "Managers add, edit and manage halls with pricing, availability calendars, images, and facilities.",
								tag: "Manager",
								tagColor: "bg-purple-100 text-purple-700",
							},
							{
								icon: "👥",
								title: "Staff Task Management",
								desc: "Assign setup tasks to staff. Track status — Pending, In Progress, Completed. Real-time updates.",
								tag: "Staff",
								tagColor: "bg-green-100 text-green-700",
							},
							{
								icon: "🔔",
								title: "Notifications & Messaging",
								desc: "Instant booking confirmations, reminders, approval alerts. In-app messaging between all parties.",
								tag: "All Roles",
								tagColor: "bg-pink-100 text-pink-700",
							},
						].map((f) => (
							<div
								className="group rounded-2xl border border-black/[0.07] bg-white p-7 transition hover:-translate-y-1 hover:shadow-xl"
								key={f.title}
							>
								<div className="mb-4 flex items-start justify-between">
									<div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#f0f2f8] text-2xl">
										{f.icon}
									</div>
									<span
										className={`rounded-full px-2.5 py-1 font-semibold text-[11px] ${f.tagColor}`}
									>
										{f.tag}
									</span>
								</div>
								<h3 className="mb-2 font-bold text-[#0d1f3c] text-base">
									{f.title}
								</h3>
								<p className="text-[#666] text-sm leading-relaxed">{f.desc}</p>
							</div>
						))}
					</div>
				</div>
			</section>

			{/* ROLES SECTION */}
			<section className="mx-auto max-w-7xl px-6 py-24" id="roles">
				<div className="mb-14 text-center">
					<p className="mb-3 font-semibold text-[#c9a84c] text-xs uppercase tracking-widest">
						4 Roles, 1 Platform
					</p>
					<h2 className="font-extrabold text-4xl text-[#0d1f3c]">
						Built for everyone involved
					</h2>
				</div>
				<div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
					{[
						{
							icon: "👤",
							role: "Customer",
							color: "bg-[#1a2f5e]",
							items: [
								"Search & book halls",
								"Schedule events",
								"Make payments",
								"Download receipts",
								"Track bookings",
							],
						},
						{
							icon: "🏢",
							role: "Hall Manager",
							color: "bg-[#c9a84c]",
							items: [
								"Manage halls & pricing",
								"Approve/reject bookings",
								"Assign staff tasks",
								"Track payments",
								"Event coordination",
							],
						},
						{
							icon: "👷",
							role: "Staff",
							color: "bg-[#2e7d32]",
							items: [
								"View assigned tasks",
								"Update task status",
								"Manage event setup",
								"Report issues",
								"Coordinate events",
							],
						},
						{
							icon: "⚙️",
							role: "Admin",
							color: "bg-[#7b1fa2]",
							items: [
								"Manage all users",
								"Role-based access",
								"System monitoring",
								"Broadcast alerts",
								"View system logs",
							],
						},
					].map((r) => (
						<div
							className="rounded-2xl border border-black/[0.07] bg-white p-6 transition hover:shadow-lg"
							key={r.role}
						>
							<div
								className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl ${r.color} text-2xl`}
							>
								{r.icon}
							</div>
							<h3 className="mb-3 font-bold text-[#0d1f3c] text-base">
								{r.role}
							</h3>
							<ul className="space-y-1.5">
								{r.items.map((item) => (
									<li
										className="flex items-center gap-2 text-[#555] text-sm"
										key={item}
									>
										<span className="h-1.5 w-1.5 rounded-full bg-[#c9a84c]" />
										{item}
									</li>
								))}
							</ul>
						</div>
					))}
				</div>
			</section>

			{/* CTA */}
			<section className="relative overflow-hidden bg-[#0d1f3c] py-28 text-center">
				<div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:40px_40px]" />
				<div className="relative z-10 mx-auto max-w-2xl px-6">
					<h2 className="mb-5 font-extrabold text-5xl text-white leading-tight">
						Ready to book your venue?
					</h2>
					<p className="mb-10 text-lg text-white/60 leading-relaxed">
						Join thousands of customers who book their dream event halls through
						Venuify.
					</p>
					<div className="flex flex-wrap justify-center gap-3.5">
						<Button
							asChild
							className="bg-[#c9a84c] px-10 font-bold text-[#0d1f3c] hover:bg-[#b8963e]"
							size="lg"
						>
							<Link href="/register">Get started free</Link>
						</Button>
						<Button
							asChild
							className="border-white/20 bg-transparent px-10 text-white hover:bg-white/[0.08]"
							size="lg"
							variant="outline"
						>
							<Link href="/login">Sign in</Link>
						</Button>
					</div>
				</div>
			</section>

			{/* FOOTER */}
			<footer className="bg-[#060e1f] px-6 py-12">
				<div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-5">
					<div className="flex items-center gap-2.5">
						<div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#c9a84c] font-bold text-[#0d1f3c] text-xs">
							V
						</div>
						<span className="font-bold text-lg text-white">Venuify</span>
					</div>
					<div className="flex gap-6">
						{["Privacy", "Terms", "Support", "Contact"].map((l) => (
							<a
								className="text-sm text-white/40 transition hover:text-white"
								href="/"
								key={l}
							>
								{l}
							</a>
						))}
					</div>
					<p className="text-sm text-white/30">
						&copy; 2026 Venuify. All rights reserved.
					</p>
				</div>
			</footer>
		</div>
	);
}
