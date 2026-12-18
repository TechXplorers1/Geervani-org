import { type ReactNode, useMemo, useState } from "react";
import { Link, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  Bell,
  CalendarDays,
  ChevronRight,
  Compass,
  ExternalLink,
  FileText,
  FolderKanban,
  HeartHandshake,
  IndianRupee,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  ShieldCheck,
  User,
  Users,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useAuth } from "@/lib/auth";
import {
  getBlogPosts,
  getContactMessages,
  getDonations,
  getEvents,
  getPrograms,
  getProjects,
  getStaff,
  getTrustees,
  type DonationRecord,
} from "@/lib/rtdb";
import type {
  BlogPost,
  ContactMessage,
  Event,
  Program,
  Project,
  Staff,
  Trustee,
} from "@shared/schema";

type AdminLayoutProps = {
  children: ReactNode;
  pageTitle?: string;
};

const SIDEBAR_STORAGE_KEY = "rsf_admin_sidebar_collapsed";

const navItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, keywords: "home overview stats analytics" },
  { href: "/admin/messages", label: "Messages", icon: Mail, keywords: "contact inquiries inbox subscribers" },
  { href: "/admin/payments", label: "Payments", icon: IndianRupee, keywords: "donations razorpay transactions" },
  { href: "/admin/programs", label: "Programs", icon: Compass, keywords: "initiatives impact education health" },
  { href: "/admin/events", label: "Events & Media", icon: CalendarDays, keywords: "workshops gallery videos youtube" },
  { href: "/admin/stories", label: "Stories", icon: HeartHandshake, keywords: "testimonials beneficiaries" },
  { href: "/admin/blog", label: "Blog Posts", icon: FileText, keywords: "articles news insights" },
  { href: "/admin/projects", label: "Projects", icon: FolderKanban, keywords: "clean water infrastructure" },
  { href: "/admin/about", label: "Team Members", icon: Users, keywords: "staff leadership people" },
  { href: "/admin/trustees", label: "Trustees", icon: ShieldCheck, keywords: "advisory board governance" },
  { href: "/admin/settings", label: "Settings", icon: Settings, keywords: "config contact hours address" },
];

export default function AdminLayout({ children, pageTitle }: AdminLayoutProps) {
  const [location, navigate] = useLocation();
  const { logout, user } = useAuth();
  const [isCollapsed, setIsCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(SIDEBAR_STORAGE_KEY) === "1";
    } catch {
      return false;
    }
  });
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isLogoutDialogOpen, setIsLogoutDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  // Shared cached queries for notifications & global search
  const { data: messages = [] } = useQuery<ContactMessage[]>({
    queryKey: ["contact-messages"],
    queryFn: getContactMessages,
  });
  const { data: donations = [] } = useQuery<DonationRecord[]>({
    queryKey: ["donations"],
    queryFn: getDonations,
  });
  const { data: programs = [] } = useQuery<Program[]>({
    queryKey: ["programs"],
    queryFn: getPrograms,
  });
  const { data: projects = [] } = useQuery<Project[]>({
    queryKey: ["projects"],
    queryFn: getProjects,
  });
  const { data: blogPosts = [] } = useQuery<BlogPost[]>({
    queryKey: ["blog-posts"],
    queryFn: getBlogPosts,
  });
  const { data: events = [] } = useQuery<Event[]>({
    queryKey: ["events"],
    queryFn: getEvents,
  });
  const { data: staff = [] } = useQuery<Staff[]>({
    queryKey: ["staff"],
    queryFn: getStaff,
  });
  const { data: trustees = [] } = useQuery<Trustee[]>({
    queryKey: ["trustees"],
    queryFn: getTrustees,
  });

  const activeNav =
    navItems.find((item) => item.href === location) || navItems[0];
  const currentTitle = pageTitle || activeNav.label;

  const toggleCollapse = () => {
    setIsCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(SIDEBAR_STORAGE_KEY, next ? "1" : "0");
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const handleConfirmLogout = async () => {
    setIsLogoutDialogOpen(false);
    await logout();
    navigate("/admin/login");
  };

  const notifications = useMemo(() => {
    const msgItems = messages.map((m) => ({
      id: `msg-${m.id}`,
      type: "message" as const,
      title: `Message from ${m.name}`,
      subtitle: m.subject,
      date: m.createdAt ? new Date(m.createdAt).getTime() : 0,
      href: "/admin/messages",
    }));
    const donationItems = donations.map((d) => ({
      id: `don-${d.id}`,
      type: "donation" as const,
      title: `₹${Number(d.amount || 0).toLocaleString()} donation`,
      subtitle: d.donorName || d.donorEmail || "Supporter",
      date: d.createdAt ? new Date(d.createdAt).getTime() : 0,
      href: "/admin/payments",
    }));
    return [...msgItems, ...donationItems]
      .sort((a, b) => b.date - a.date)
      .slice(0, 6);
  }, [messages, donations]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];

    const sectionMatches = navItems
      .filter(
        (item) =>
          item.label.toLowerCase().includes(q) ||
          item.keywords.toLowerCase().includes(q)
      )
      .map((item) => ({
        id: `nav-${item.href}`,
        label: item.label,
        meta: "Admin Section",
        href: item.href,
      }));

    const recordMatches = [
      ...programs.map((p) => ({
        id: `prog-${p.id}`,
        label: p.title,
        meta: `Program · ${p.category}`,
        href: "/admin/programs",
      })),
      ...projects.map((p) => ({
        id: `proj-${p.id}`,
        label: p.title,
        meta: `Project · ${p.category}`,
        href: "/admin/projects",
      })),
      ...blogPosts.map((b) => ({
        id: `blog-${b.id}`,
        label: b.title,
        meta: `Blog · ${b.category}`,
        href: "/admin/blog",
      })),
      ...events
        .filter((e) => Boolean(e.title?.trim()))
        .map((e) => ({
          id: `ev-${e.id}`,
          label: e.title,
          meta: `Event · ${e.location || "RootSpring"}`,
          href: "/admin/events",
        })),
      ...staff.map((s) => ({
        id: `staff-${s.id}`,
        label: s.name,
        meta: `Team · ${s.role}`,
        href: "/admin/about",
      })),
      ...trustees.map((t) => ({
        id: `tr-${t.id}`,
        label: t.name,
        meta: `${t.category} · ${t.role}`,
        href: "/admin/trustees",
      })),
    ].filter(
      (r) =>
        r.label.toLowerCase().includes(q) || r.meta.toLowerCase().includes(q)
    );

    return [...sectionMatches, ...recordMatches].slice(0, 8);
  }, [searchQuery, programs, projects, blogPosts, events, staff, trustees]);

  const adminEmail = user?.email || "admin@rootspring.org";
  const adminInitials = (user?.email?.[0] || "A").toUpperCase();

  const renderNavContent = (collapsed: boolean, onItemClick?: () => void) => (
    <div className="flex h-full flex-col bg-[#081D42] text-white">
      {/* Sidebar Header */}
      <div
        className={`shrink-0 h-16 border-b border-[#1769AA]/30 flex items-center ${
          collapsed ? "justify-center px-2" : "justify-between px-4"
        }`}
      >
        <Link href="/admin" onClick={onItemClick}>
          <a className="flex items-center gap-2.5 min-w-0">
            {collapsed ? (
              <img
                src="/favicon.png?v=2"
                alt="RootSpring Foundation"
                className="h-9 w-9 rounded-lg object-contain shrink-0"
              />
            ) : (
              <div className="flex items-center gap-2.5 min-w-0">
                <img
                  src="/logo.png"
                  alt="RootSpring Foundation"
                  className="h-8 w-auto object-contain brightness-0 invert shrink-0"
                />
              </div>
            )}
          </a>
        </Link>

        {!onItemClick && (
          <button
            type="button"
            onClick={toggleCollapse}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="hidden md:inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#EFF6FF]/75 hover:bg-[#1769AA]/30 hover:text-white transition-colors"
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </button>
        )}
      </div>

      {!collapsed && (
        <div className="px-4 pt-3 pb-1">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#3B82C4]">
            Admin Console
          </p>
        </div>
      )}

      {/* Navigation Links */}
      <nav className="flex-1 min-h-0 overflow-y-auto px-2.5 py-2 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location === item.href;

          const buttonEl = (
            <Link key={item.href} href={item.href} onClick={onItemClick}>
              <button
                type="button"
                className={`group relative w-full flex items-center ${
                  collapsed ? "justify-center px-2" : "px-3"
                } py-2.5 rounded-xl text-sm font-medium text-left transition-all duration-150 ${
                  isActive
                    ? "bg-[#1769AA] text-white shadow-[0_4px_14px_rgba(23,105,170,0.4)]"
                    : "text-[#EFF6FF]/75 hover:bg-[#1769AA]/25 hover:text-white"
                }`}
              >
                {isActive && !collapsed && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#EFF6FF]"
                  />
                )}
                <Icon
                  className={`h-4 w-4 shrink-0 transition-transform duration-150 ${
                    isActive ? "text-white" : "text-[#EFF6FF]/75 group-hover:text-white"
                  }`}
                />
                {!collapsed && (
                  <span className="ml-3 truncate">{item.label}</span>
                )}
              </button>
            </Link>
          );

          if (collapsed) {
            return (
              <Tooltip key={item.href} delayDuration={150}>
                <TooltipTrigger asChild>{buttonEl}</TooltipTrigger>
                <TooltipContent side="right" className="bg-[#081D42] text-white border-[#1769AA]">
                  {item.label}
                </TooltipContent>
              </Tooltip>
            );
          }

          return buttonEl;
        })}
      </nav>

      {/* Pinned Logout Footer */}
      <div className="shrink-0 mt-auto p-3 border-t border-[#1769AA]/30 bg-[#081D42]">
        {collapsed ? (
          <Tooltip delayDuration={150}>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="w-full h-10 text-[#EFF6FF]/80 hover:bg-[#1769AA]/30 hover:text-white rounded-xl"
                onClick={() => setIsLogoutDialogOpen(true)}
                aria-label="Logout"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right" className="bg-[#081D42] text-white border-[#1769AA]">
              Logout
            </TooltipContent>
          </Tooltip>
        ) : (
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start px-3 h-10 text-[#EFF6FF]/80 hover:bg-[#1769AA]/30 hover:text-white rounded-xl"
            onClick={() => setIsLogoutDialogOpen(true)}
          >
            <LogOut className="h-4 w-4 mr-2.5" />
            <span>Logout</span>
          </Button>
        )}
      </div>
    </div>
  );

  return (
    <div className="admin-shell min-h-screen md:h-screen md:overflow-hidden flex bg-[#EFF6FF]/55 text-[#081D42]">
      {/* Desktop Collapsible Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: isCollapsed ? 76 : 256 }}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className="hidden md:flex md:shrink-0 md:h-screen flex-col border-r border-[#1769AA]/25 bg-[#081D42] overflow-hidden shadow-lg z-20"
      >
        {renderNavContent(isCollapsed)}
      </motion.aside>

      {/* Mobile Drawer Sidebar */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent
          side="left"
          className="p-0 w-72 bg-[#081D42] border-r border-[#1769AA]/30 text-white"
        >
          <SheetHeader className="sr-only">
            <SheetTitle>Admin Navigation</SheetTitle>
          </SheetHeader>
          {renderNavContent(false, () => setMobileOpen(false))}
        </SheetContent>
      </Sheet>

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col md:h-screen md:overflow-hidden">
        {/* Sticky Top Header */}
        <header className="sticky top-0 z-30 h-16 shrink-0 border-b border-[#DCE7F5] bg-[#FFFFFF]/95 backdrop-blur-md px-4 md:px-6 flex items-center justify-between gap-3">
          {/* Left: Mobile Trigger + Title & Breadcrumb */}
          <div className="flex items-center gap-3 min-w-0">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setMobileOpen(true)}
              className="md:hidden text-[#081D42] hover:bg-[#EFF6FF]"
              aria-label="Open admin menu"
            >
              <Menu className="h-5 w-5" />
            </Button>

            <div className="min-w-0">
              <div className="hidden sm:flex items-center gap-1.5 text-[11px] font-medium text-[#52647D]">
                <Link href="/admin">
                  <a className="hover:text-[#1769AA] transition-colors">Admin</a>
                </Link>
                <ChevronRight className="h-3 w-3 text-[#3B82C4]" />
                <span className="text-[#1769AA] font-semibold truncate">
                  {currentTitle}
                </span>
              </div>
              <h2 className="font-heading font-bold text-base sm:text-lg text-[#081D42] truncate leading-tight">
                {currentTitle}
              </h2>
            </div>
          </div>

          {/* Center/Right: Global Search + Notifications + View Website + Profile */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Global Search */}
            <div className="relative hidden lg:block w-64 xl:w-72">
              <Search className="h-4 w-4 text-[#52647D] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                type="search"
                placeholder="Search admin..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setIsSearchFocused(true)}
                onBlur={() => setTimeout(() => setIsSearchFocused(false), 160)}
                className="h-9 pl-9 pr-8 rounded-full bg-[#EFF6FF]/75 border-[#DCE7F5] text-sm text-[#081D42] placeholder:text-[#52647D]/70 focus-visible:ring-[#1769AA]"
                data-testid="input-admin-global-search"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#52647D] hover:text-[#081D42]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}

              {isSearchFocused && searchQuery.trim() && (
                <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-[#DCE7F5] bg-[#FFFFFF] shadow-xl p-2 z-50">
                  {searchResults.length === 0 ? (
                    <p className="px-3 py-4 text-center text-xs text-[#52647D]">
                      No matching sections or records.
                    </p>
                  ) : (
                    <ul className="space-y-0.5 max-h-72 overflow-y-auto">
                      {searchResults.map((res) => (
                        <li key={res.id}>
                          <button
                            type="button"
                            onMouseDown={(e) => {
                              e.preventDefault();
                              setSearchQuery("");
                              setIsSearchFocused(false);
                              navigate(res.href);
                            }}
                            className="w-full text-left px-3 py-2 rounded-xl hover:bg-[#EFF6FF] transition-colors flex flex-col"
                          >
                            <span className="text-sm font-medium text-[#081D42] truncate">
                              {res.label}
                            </span>
                            <span className="text-[11px] text-[#1769AA]">
                              {res.meta}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>

            {/* Notification Bell Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="relative h-9 w-9 rounded-full border border-[#DCE7F5] bg-[#EFF6FF]/50 hover:bg-[#EFF6FF] text-[#081D42]"
                  aria-label="Recent notifications"
                >
                  <Bell className="h-4 w-4" />
                  {notifications.length > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 h-4 min-w-[16px] px-1 rounded-full bg-[#1769AA] text-white text-[10px] font-bold flex items-center justify-center">
                      {notifications.length}
                    </span>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-80 rounded-2xl p-2">
                <DropdownMenuLabel className="text-xs font-bold uppercase tracking-wider text-[#1769AA] px-2 py-1.5">
                  Recent Activity
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {notifications.length === 0 ? (
                  <p className="px-3 py-4 text-xs text-center text-[#52647D]">
                    No recent messages or donations yet.
                  </p>
                ) : (
                  notifications.map((item) => (
                    <DropdownMenuItem
                      key={item.id}
                      onClick={() => navigate(item.href)}
                      className="cursor-pointer rounded-xl px-2.5 py-2 flex items-start gap-2.5"
                    >
                      <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#1769AA]">
                        {item.type === "donation" ? (
                          <IndianRupee className="h-3.5 w-3.5" />
                        ) : (
                          <Mail className="h-3.5 w-3.5" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-[#081D42] truncate">
                          {item.title}
                        </p>
                        <p className="text-[11px] text-[#52647D] truncate">
                          {item.subtitle}
                        </p>
                      </div>
                    </DropdownMenuItem>
                  ))
                )}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* View Website */}
            <Link href="/">
              <Button
                variant="outline"
                size="sm"
                className="hidden sm:inline-flex h-9 rounded-full border-[#DCE7F5] text-[#081D42] hover:bg-[#EFF6FF] hover:text-[#1769AA] hover:border-[#3B82C4]"
              >
                <ExternalLink className="h-3.5 w-3.5 mr-1.5" />
                View Website
              </Button>
            </Link>

            {/* Admin Profile Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="inline-flex items-center gap-2 rounded-full border border-[#DCE7F5] bg-[#FFFFFF] hover:bg-[#EFF6FF]/60 pl-1.5 pr-3 py-1 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1769AA]"
                  aria-label="Admin profile menu"
                >
                  <div className="h-7 w-7 rounded-full bg-gradient-to-br from-[#081D42] to-[#1769AA] text-white text-xs font-bold flex items-center justify-center overflow-hidden">
                    {user?.photoURL ? (
                      <img
                        src={user.photoURL}
                        alt="Admin profile"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      adminInitials
                    )}
                  </div>
                  <span className="hidden md:inline text-xs font-semibold text-[#081D42] max-w-[130px] truncate">
                    Admin
                  </span>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 rounded-2xl p-1.5">
                <DropdownMenuLabel className="px-2.5 py-2">
                  <p className="text-xs font-bold text-[#081D42]">
                    RootSpring Admin
                  </p>
                  <p className="text-[11px] font-normal text-[#52647D] truncate">
                    {adminEmail}
                  </p>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => navigate("/admin")}
                  className="cursor-pointer rounded-xl"
                >
                  <LayoutDashboard className="h-4 w-4 mr-2 text-[#1769AA]" />
                  Dashboard
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => navigate("/admin/settings")}
                  className="cursor-pointer rounded-xl"
                >
                  <User className="h-4 w-4 mr-2 text-[#1769AA]" />
                  Site Settings
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => navigate("/")}
                  className="cursor-pointer rounded-xl sm:hidden"
                >
                  <ExternalLink className="h-4 w-4 mr-2 text-[#1769AA]" />
                  View Website
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => setIsLogoutDialogOpen(true)}
                  className="cursor-pointer rounded-xl text-red-600 focus:text-red-600"
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Scrollable Right Content Area */}
        <main className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <motion.div
            key={location}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-[1400px] mx-auto"
          >
            {children}
          </motion.div>
        </main>
      </div>

      {/* Logout Confirmation Dialog */}
      <AlertDialog
        open={isLogoutDialogOpen}
        onOpenChange={setIsLogoutDialogOpen}
      >
        <AlertDialogContent className="sm:max-w-[400px] rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-heading text-lg font-bold text-[#081D42]">
              Sign out of Admin?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-sm text-[#52647D]">
              You will be signed out of the RootSpring Foundation admin console.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2">
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <Button
              type="button"
              variant="destructive"
              onClick={() => void handleConfirmLogout()}
            >
              Logout
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
