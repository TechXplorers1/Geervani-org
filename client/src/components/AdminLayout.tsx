// client/src/components/AdminLayout.tsx

import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import {
  Home,
  LayoutDashboard,
  BookOpen,
  Users,
  Layers,
  LogOut,
  Heart,
  Calendar,
} from "lucide-react";
import { useAuth } from "@/lib/auth";

type AdminLayoutProps = {
  children: ReactNode;
};

const navItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/messages", label: "Messages", icon: BookOpen },
  { href: "/admin/payments", label: "Payments", icon: Layers },
  { href: "/admin/programs", label: "Programs", icon: BookOpen },
  { href: "/admin/events", label: "Events", icon: Calendar },             // Added
  { href: "/admin/stories", label: "Stories", icon: Heart },
  { href: "/admin/blog", label: "Blog Posts", icon: BookOpen },
  { href: "/admin/about", label: "Team Members", icon: Users },
  { href: "/admin/trustees", label: "Trustees", icon: Users },             // Added
  { href: "/admin/projects", label: "Projects", icon: Layers },
  { href: "/admin/settings", label: "Settings", icon: BookOpen },
];

export default function AdminLayout({ children }: AdminLayoutProps) {
  const [location, navigate] = useLocation();
  const { logout } = useAuth();

  const handleLogout = async () => {
    const confirmed = window.confirm("Are you sure you want to logout?");
    if (!confirmed) return;

    await logout();
    navigate("/admin/login");
  };

  return (
    <div className="min-h-screen md:h-screen md:overflow-hidden flex bg-muted/10">
      {/* Sidebar */}
      <aside className="hidden md:flex md:w-64 md:shrink-0 md:h-screen flex-col border-r border-[#1769AA]/25 bg-[#081D42] text-slate-100">
        <div className="shrink-0 px-6 py-4 border-b border-[#1769AA]/25">
          <h1 className="font-heading font-bold text-xl text-white">RSF Admin</h1>
          <p className="text-xs text-[#EFF6FF]/75">Internal dashboard</p>
        </div>

        <nav className="flex-1 min-h-0 overflow-y-auto px-2 py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.href;
            return (
              <Link key={item.href} href={item.href}>
                <button
                  className={`w-full flex items-center gap-2 px-3 py-2 rounded-md text-sm font-sans text-left transition 
                    ${isActive
                      ? "bg-[#1769AA] text-white"
                      : "text-[#EFF6FF]/75 hover:bg-[#1769AA]/30 hover:text-white"
                    }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </button>
              </Link>
            );
          })}
        </nav>

        <div className="shrink-0 mt-auto p-4 border-t border-[#1769AA]/25 bg-[#081D42]">
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-center text-[#EFF6FF]/75 hover:bg-[#1769AA]/30 hover:text-white"
            onClick={handleLogout}
          >
            <LogOut className="h-4 w-4 mr-2" />
            Logout
          </Button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 min-w-0 flex flex-col md:h-screen md:overflow-hidden">
        {/* Top bar */}
        <header className="h-14 shrink-0 border-b flex items-center justify-between px-4 md:px-6 bg-white">
          <h2 className="font-heading font-semibold text-lg">Admin Dashboard</h2>
          <Link href="/">
            <Button variant="outline" size="sm" className="hidden sm:inline-flex">
              <Home className="h-4 w-4 mr-2" />
              View Website
            </Button>
          </Link>
        </header>

        {/* Content */}
        <main className="flex-1 min-h-0 overflow-y-auto p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
