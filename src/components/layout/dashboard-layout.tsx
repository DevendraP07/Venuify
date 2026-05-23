"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  LayoutDashboard, Building2, CalendarCheck, CreditCard, Bell,
  MessageSquare, User, LogOut, Menu, ChevronRight,
  Users, Shield, Activity, CheckSquare, ClipboardList,
} from "lucide-react";
import { authClient } from "@/server/better-auth/client";
import { api } from "@/trpc/react";

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
}

const NAV_BY_ROLE: Record<string, NavItem[]> = {
  customer: [
    { label: "Dashboard", href: "/customer/dashboard", icon: LayoutDashboard },
    { label: "Browse Halls", href: "/customer/halls", icon: Building2 },
    { label: "My Bookings", href: "/customer/bookings", icon: CalendarCheck },
    { label: "Payments", href: "/customer/payments", icon: CreditCard },
    { label: "Messages", href: "/customer/messages", icon: MessageSquare },
    { label: "Notifications", href: "/customer/notifications", icon: Bell },
    { label: "Profile", href: "/customer/profile", icon: User },
  ],
  hall_manager: [
    { label: "Dashboard", href: "/manager/dashboard", icon: LayoutDashboard },
    { label: "My Halls", href: "/manager/halls", icon: Building2 },
    { label: "Bookings", href: "/manager/bookings", icon: CalendarCheck },
    { label: "Event Schedule", href: "/manager/schedule", icon: ClipboardList },
    { label: "Staff Tasks", href: "/manager/tasks", icon: CheckSquare },
    { label: "Payments", href: "/manager/payments", icon: CreditCard },
    { label: "Messages", href: "/manager/messages", icon: MessageSquare },
    { label: "Notifications", href: "/manager/notifications", icon: Bell },
    { label: "Profile", href: "/manager/profile", icon: User },
  ],
  staff: [
    { label: "Dashboard", href: "/staff/dashboard", icon: LayoutDashboard },
    { label: "My Tasks", href: "/staff/tasks", icon: CheckSquare },
    { label: "Events", href: "/staff/events", icon: CalendarCheck },
    { label: "Messages", href: "/staff/messages", icon: MessageSquare },
    { label: "Notifications", href: "/staff/notifications", icon: Bell },
    { label: "Profile", href: "/staff/profile", icon: User },
  ],
  admin: [
    { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
    { label: "Users", href: "/admin/users", icon: Users },
    { label: "All Halls", href: "/admin/halls", icon: Building2 },
    { label: "All Bookings", href: "/admin/bookings", icon: CalendarCheck },
    { label: "System Logs", href: "/admin/logs", icon: Activity },
    { label: "Security", href: "/admin/security", icon: Shield },
    { label: "Notifications", href: "/admin/notifications", icon: Bell },
    { label: "Profile", href: "/admin/profile", icon: User },
  ],
};

const ROLE_COLORS: Record<string, string> = {
  customer: "bg-blue-100 text-blue-700",
  hall_manager: "bg-amber-100 text-amber-700",
  staff: "bg-green-100 text-green-700",
  admin: "bg-purple-100 text-purple-700",
};

const ROLE_LABELS: Record<string, string> = {
  customer: "Customer",
  hall_manager: "Hall Manager",
  staff: "Staff",
  admin: "Admin",
};

interface DashboardLayoutProps {
  children: React.ReactNode;
  role: string;
  userName: string;
}

export function DashboardLayout({ children, role, userName }: DashboardLayoutProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // FIX: fallback to customer nav if role not found — prevents 'undefined' error
  const navItems: NavItem[] = NAV_BY_ROLE[role] ?? NAV_BY_ROLE.customer ?? [];

  const { data: unreadData } = api.notification.unreadCount.useQuery();
  const unreadCount = unreadData?.count ?? 0;

  const handleLogout = async () => {
    await authClient.signOut();
    toast.success("Signed out successfully");
    router.push("/");
  };

  const closeSidebar = () => setSidebarOpen(false);

  const SidebarContent = () => (
    <div className="flex h-full flex-col">
      {/* Logo */}
      <div className="flex h-16 items-center gap-2.5 border-b border-sidebar-border px-5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#c9a84c] text-xs font-bold text-[#0d1f3c]">V</div>
        <span className="text-base font-bold text-sidebar-foreground">Venuify</span>
      </div>

      {/* User info */}
      <div className="border-b border-sidebar-border px-4 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-sidebar-accent text-sm font-bold text-sidebar-accent-foreground">
            {userName.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-sidebar-foreground">{userName}</p>
            <Badge className={cn("mt-0.5 text-[10px] px-1.5 py-0", ROLE_COLORS[role] ?? "bg-gray-100 text-gray-700")}>
              {ROLE_LABELS[role] ?? role}
            </Badge>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <ScrollArea className="flex-1 px-3 py-4">
        <nav className="space-y-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            const isBell = item.icon === Bell;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={closeSidebar}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-sidebar-primary text-sidebar-primary-foreground"
                    : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="flex-1">{item.label}</span>
                {isBell && unreadCount > 0 && (
                  <Badge className="h-5 min-w-5 bg-red-500 text-white text-[10px] px-1.5">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </Badge>
                )}
                {isActive && <ChevronRight className="h-3 w-3" />}
              </Link>
            );
          })}
        </nav>
      </ScrollArea>

      {/* Logout */}
      <div className="border-t border-sidebar-border p-3">
        <Button
          variant="ghost"
          className="w-full justify-start gap-3 text-sidebar-foreground/70 hover:text-red-400 hover:bg-red-500/10"
          onClick={handleLogout}
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </Button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-background">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 bg-sidebar lg:flex lg:flex-col">
        <SidebarContent />
      </aside>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          {/* FIX: use role="button" + onKeyDown + aria-label for accessibility */}
          <div
            aria-label="Close sidebar"
            className="absolute inset-0 bg-black/50"
            role="button"
            tabIndex={0}
            onClick={closeSidebar}
            onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") closeSidebar(); }}
          />
          <aside className="absolute left-0 top-0 h-full w-64 bg-sidebar">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Top bar */}
        <header className="flex h-16 items-center gap-4 border-b bg-card px-6">
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </Button>
          <div className="flex-1" />
          <Link
            href={`/${role === "hall_manager" ? "manager" : role}/notifications`}
            className="relative"
          >
            <Bell className="h-5 w-5 text-muted-foreground" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </Link>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}