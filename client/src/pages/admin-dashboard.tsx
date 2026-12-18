import { useMemo } from "react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { motion, useReducedMotion } from "framer-motion";
import { format, formatDistanceToNow } from "date-fns";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowRight,
  CalendarDays,
  Compass,
  FileText,
  FolderKanban,
  HeartHandshake,
  ImagePlus,
  IndianRupee,
  Mail,
  PlusCircle,
  ShieldCheck,
  TrendingUp,
  UserPlus,
  Users,
} from "lucide-react";
import AdminLayout from "@/components/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import {
  getBlogPosts,
  getContactMessages,
  getDonations,
  getEvents,
  getPrograms,
  getProjects,
  getStaff,
  getStories,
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
  Story,
  Trustee,
} from "@shared/schema";

const QUICK_ACTIONS = [
  {
    label: "Add New Program",
    subtitle: "Launch community initiative",
    href: "/admin/programs",
    icon: Compass,
  },
  {
    label: "Create Blog Post",
    subtitle: "Publish impact story",
    href: "/admin/blog",
    icon: FileText,
  },
  {
    label: "Add Event",
    subtitle: "Schedule workshop or camp",
    href: "/admin/events",
    icon: CalendarDays,
  },
  {
    label: "Upload Event Media",
    subtitle: "Add photos & YouTube links",
    href: "/admin/events",
    icon: ImagePlus,
  },
  {
    label: "Add Project",
    subtitle: "Create field project",
    href: "/admin/projects",
    icon: FolderKanban,
  },
  {
    label: "Add Team Member",
    subtitle: "Update leadership staff",
    href: "/admin/about",
    icon: UserPlus,
  },
  {
    label: "Add Trustee",
    subtitle: "Manage board & advisors",
    href: "/admin/trustees",
    icon: ShieldCheck,
  },
  {
    label: "View Messages",
    subtitle: "Review inquiries & leads",
    href: "/admin/messages",
    icon: Mail,
  },
] as const;

export default function AdminDashboard() {
  const prefersReducedMotion = useReducedMotion();

  const { data: programs = [], isLoading: isProgramsLoading, error: programsError } =
    useQuery<Program[]>({
      queryKey: ["programs"],
      queryFn: getPrograms,
    });

  const { data: blogPosts = [], isLoading: isBlogLoading, error: blogError } =
    useQuery<BlogPost[]>({
      queryKey: ["blog-posts"],
      queryFn: getBlogPosts,
    });

  const { data: staff = [], isLoading: isStaffLoading, error: staffError } =
    useQuery<Staff[]>({
      queryKey: ["staff"],
      queryFn: getStaff,
    });

  const { data: projects = [], isLoading: isProjectsLoading, error: projectsError } =
    useQuery<Project[]>({
      queryKey: ["projects"],
      queryFn: getProjects,
    });

  const { data: messages = [], isLoading: isMessagesLoading } =
    useQuery<ContactMessage[]>({
      queryKey: ["contact-messages"],
      queryFn: getContactMessages,
    });

  const { data: donations = [], isLoading: isDonationsLoading } =
    useQuery<DonationRecord[]>({
      queryKey: ["donations"],
      queryFn: getDonations,
    });

  const { data: events = [] } = useQuery<Event[]>({
    queryKey: ["events"],
    queryFn: getEvents,
  });

  const { data: stories = [] } = useQuery<Story[]>({
    queryKey: ["stories"],
    queryFn: getStories,
  });

  const { data: trustees = [] } = useQuery<Trustee[]>({
    queryKey: ["trustees"],
    queryFn: getTrustees,
  });

  const totalDonations = donations.reduce(
    (acc, curr) => acc + Number(curr.amount || 0),
    0
  );
  const receivedDonationsCount = donations.filter(
    (d) => d.status === "received" || Boolean(d.paymentId)
  ).length;
  const publishedProgramsCount = programs.filter(
    (p) => (p.publicationStatus ?? "Published") === "Published"
  ).length;

  // Monthly donation trends from actual database records
  const monthlyDonationsData = useMemo(() => {
    const map = new Map<
      string,
      { key: string; month: string; amount: number; count: number; sortTs: number }
    >();

    donations.forEach((donation) => {
      const date = donation.createdAt ? new Date(donation.createdAt) : null;
      if (!date || Number.isNaN(date.getTime())) return;
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
      const label = format(date, "MMM yy");
      const existing = map.get(key);
      if (existing) {
        existing.amount += Number(donation.amount || 0);
        existing.count += 1;
      } else {
        map.set(key, {
          key,
          month: label,
          amount: Number(donation.amount || 0),
          count: 1,
          sortTs: new Date(date.getFullYear(), date.getMonth(), 1).getTime(),
        });
      }
    });

    return Array.from(map.values()).sort((a, b) => a.sortTs - b.sortTs);
  }, [donations]);

  // Real month-over-month donation trend (only shown if at least 2 months of data exist)
  const donationTrendLabel = useMemo(() => {
    if (monthlyDonationsData.length < 2) return null;
    const prev = monthlyDonationsData[monthlyDonationsData.length - 2].amount;
    const latest = monthlyDonationsData[monthlyDonationsData.length - 1].amount;
    if (prev <= 0) return null;
    const pct = Math.round(((latest - prev) / prev) * 100);
    return `${pct >= 0 ? "+" : ""}${pct}% vs prior month`;
  }, [monthlyDonationsData]);

  // Donations breakdown by program
  const donationsByProgram = useMemo(() => {
    const map = new Map<string, number>();
    donations.forEach((d) => {
      const prog = (d.program || "general").trim();
      map.set(prog, (map.get(prog) || 0) + Number(d.amount || 0));
    });
    return Array.from(map.entries())
      .map(([name, amount]) => ({
        name: name.charAt(0).toUpperCase() + name.slice(1),
        amount,
      }))
      .sort((a, b) => b.amount - a.amount);
  }, [donations]);

  // Program participation / category distribution from real programs
  const programCategoryData = useMemo(() => {
    const map = new Map<string, number>();
    programs.forEach((p) => {
      const cat = (p.category || "General").trim();
      map.set(cat, (map.get(cat) || 0) + 1);
    });
    return Array.from(map.entries()).map(([category, count]) => ({
      category: category.length > 16 ? `${category.slice(0, 14)}…` : category,
      fullCategory: category,
      count,
    }));
  }, [programs]);

  // Real Recent Activity Timeline from timestamped records
  const activityTimeline = useMemo(() => {
    type ActivityItem = {
      id: string;
      title: string;
      detail: string;
      timestamp: number;
      href: string;
      kind: "message" | "donation" | "blog" | "event";
    };

    const items: ActivityItem[] = [];

    messages.forEach((m) => {
      const ts = m.createdAt ? new Date(m.createdAt).getTime() : 0;
      items.push({
        id: `act-msg-${m.id}`,
        title: "New contact form submission",
        detail: `${m.name} — ${m.subject}`,
        timestamp: Number.isNaN(ts) ? 0 : ts,
        href: "/admin/messages",
        kind: "message",
      });
    });

    donations.forEach((d) => {
      const ts = d.createdAt ? new Date(d.createdAt).getTime() : 0;
      const isPaid = d.status === "received" || Boolean(d.paymentId);
      items.push({
        id: `act-don-${d.id}`,
        title: isPaid ? "Donation received" : "Donation initiated",
        detail: `₹${Number(d.amount || 0).toLocaleString()} · ${
          d.donorName || d.donorEmail
        }`,
        timestamp: Number.isNaN(ts) ? 0 : ts,
        href: "/admin/payments",
        kind: "donation",
      });
    });

    blogPosts.forEach((b) => {
      const ts = b.publishedAt ? new Date(b.publishedAt).getTime() : 0;
      items.push({
        id: `act-blog-${b.id}`,
        title: "Blog post published",
        detail: b.title,
        timestamp: Number.isNaN(ts) ? 0 : ts,
        href: "/admin/blog",
        kind: "blog",
      });
    });

    events.forEach((e) => {
      if (!e.title?.trim()) return;
      const ts = e.date ? new Date(e.date).getTime() : 0;
      items.push({
        id: `act-ev-${e.id}`,
        title: ts >= Date.now() ? "Upcoming event scheduled" : "Event archived",
        detail: e.title,
        timestamp: Number.isNaN(ts) ? 0 : ts,
        href: "/admin/events",
        kind: "event",
      });
    });

    return items.sort((a, b) => b.timestamp - a.timestamp).slice(0, 6);
  }, [messages, donations, blogPosts, events]);

  const statCards = [
    {
      label: "Total Donations",
      value: isDonationsLoading
        ? undefined
        : `₹${totalDonations.toLocaleString()}`,
      description: `${donations.length} contributions · ${receivedDonationsCount} received`,
      trend: donationTrendLabel,
      icon: IndianRupee,
      href: "/admin/payments",
      accentBg: "bg-[#081D42] text-white",
      cardTint: "from-[#FFFFFF] to-[#EFF6FF]/65",
    },
    {
      label: "Messages",
      value: isMessagesLoading ? undefined : messages.length.toString(),
      description: "Contact form submissions",
      trend: null,
      icon: Mail,
      href: "/admin/messages",
      accentBg: "bg-[#1769AA] text-white",
      cardTint: "from-[#FFFFFF] to-[#EFF6FF]/55",
    },
    {
      label: "Programs",
      value: isProgramsLoading ? undefined : programs.length.toString(),
      description: `${publishedProgramsCount} published community programs`,
      trend: null,
      icon: Compass,
      href: "/admin/programs",
      accentBg: "bg-[#3B82C4] text-white",
      cardTint: "from-[#FFFFFF] to-[#EFF6FF]/55",
    },
    {
      label: "Projects",
      value: isProjectsLoading ? undefined : projects.length.toString(),
      description: "Ongoing & completed projects",
      trend: null,
      icon: FolderKanban,
      href: "/admin/projects",
      accentBg: "bg-[#EFF6FF] text-[#1769AA] border border-[#3B82C4]/30",
      cardTint: "from-[#FFFFFF] to-[#EFF6FF]/45",
    },
    {
      label: "Blog Posts",
      value: isBlogLoading ? undefined : blogPosts.length.toString(),
      description: "Stories & insights published",
      trend: null,
      icon: FileText,
      href: "/admin/blog",
      accentBg: "bg-[#EFF6FF] text-[#081D42] border border-[#3B82C4]/30",
      cardTint: "from-[#FFFFFF] to-[#EFF6FF]/45",
    },
    {
      label: "Team Members",
      value: isStaffLoading ? undefined : staff.length.toString(),
      description: "Active staff & leadership",
      trend: null,
      icon: Users,
      href: "/admin/about",
      accentBg: "bg-[#1769AA]/12 text-[#1769AA] border border-[#1769AA]/20",
      cardTint: "from-[#FFFFFF] to-[#EFF6FF]/55",
    },
  ];

  const todayFormatted = format(new Date(), "EEEE, MMMM d, yyyy");

  return (
    <AdminLayout pageTitle="Dashboard">
      <div className="space-y-7">
        {/* 1. Welcome Banner */}
        <motion.section
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#081D42] via-[#0E2F66] to-[#1769AA] p-6 sm:p-8 text-white shadow-[0_18px_45px_rgba(8,29,66,0.16)]"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-[#3B82C4]/25 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/3 -bottom-20 h-48 w-48 rounded-full bg-[#EFF6FF]/10 blur-2xl"
          />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#EFF6FF]/80">
                {todayFormatted}
              </p>
              <h1 className="font-heading text-2xl sm:text-3xl font-bold tracking-tight text-white">
                Welcome Back, Admin!
              </h1>
              <p className="text-sm sm:text-base text-[#EFF6FF]/85 max-w-2xl">
                Here&apos;s what&apos;s happening at RootSpring Foundation today.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15 px-4 py-2.5">
                <p className="text-[11px] uppercase tracking-wider text-[#EFF6FF]/75">
                  Events Archive
                </p>
                <p className="font-heading text-lg font-bold text-white">
                  {events.filter((e) => Boolean(e.title?.trim())).length}
                </p>
              </div>
              <div className="rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15 px-4 py-2.5">
                <p className="text-[11px] uppercase tracking-wider text-[#EFF6FF]/75">
                  Impact Stories
                </p>
                <p className="font-heading text-lg font-bold text-white">
                  {stories.length}
                </p>
              </div>
              <div className="rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15 px-4 py-2.5">
                <p className="text-[11px] uppercase tracking-wider text-[#EFF6FF]/75">
                  Governance
                </p>
                <p className="font-heading text-lg font-bold text-white">
                  {trustees.length}
                </p>
              </div>
            </div>
          </div>
        </motion.section>

        {/* 2. Statistics Cards */}
        <section aria-label="Dashboard statistics">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {statCards.map((card, index) => {
              const Icon = card.icon;
              return (
                <motion.div
                  key={card.label}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.04 }}
                >
                  <Link href={card.href}>
                    <a className="block group">
                      <Card
                        className={`rounded-2xl border-[#DCE7F5] bg-gradient-to-br ${card.cardTint} shadow-sm hover:shadow-[0_14px_32px_rgba(8,29,66,0.10)] hover:border-[#3B82C4]/60 hover:-translate-y-1 transition-all duration-200`}
                      >
                        <CardContent className="p-5 sm:p-6">
                          <div className="flex items-start justify-between gap-4">
                            <div className="space-y-1.5 min-w-0">
                              <p className="text-xs font-semibold uppercase tracking-wider text-[#52647D]">
                                {card.label}
                              </p>
                              {card.value === undefined ? (
                                <Skeleton className="h-9 w-24 mt-1" />
                              ) : (
                                <p className="font-heading text-3xl font-bold tracking-tight text-[#081D42]">
                                  {card.value}
                                </p>
                              )}
                            </div>

                            <div
                              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl shadow-xs transition-transform duration-200 group-hover:scale-105 ${card.accentBg}`}
                            >
                              <Icon className="h-5 w-5" aria-hidden="true" />
                            </div>
                          </div>

                          <div className="mt-4 pt-3 border-t border-[#DCE7F5]/70 flex items-center justify-between gap-2">
                            <span className="text-xs text-[#52647D] truncate">
                              {card.description}
                            </span>
                            {card.trend ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#EFF6FF] border border-[#3B82C4]/30 px-2 py-0.5 text-[11px] font-semibold text-[#1769AA] shrink-0">
                                <TrendingUp className="h-3 w-3" />
                                {card.trend}
                              </span>
                            ) : (
                              <ArrowRight className="h-3.5 w-3.5 text-[#3B82C4] opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all shrink-0" />
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    </a>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* 3. Analytics Section + Recent Activity */}
        <section
          aria-label="Analytics and activity"
          className="grid grid-cols-1 xl:grid-cols-12 gap-6"
        >
          {/* Left 8 Columns: Donation Overview + Program Overview Charts */}
          <div className="xl:col-span-8 space-y-6">
            {/* Monthly Donation Trends */}
            <Card className="rounded-2xl border-[#DCE7F5] bg-[#FFFFFF] shadow-sm">
              <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2">
                <div>
                  <CardTitle className="font-heading text-lg font-bold text-[#081D42]">
                    Donation Overview &amp; Monthly Trends
                  </CardTitle>
                  <p className="text-xs text-[#52647D] mt-0.5">
                    Real contribution totals recorded across months
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-xs text-[#1769AA] hover:text-[#081D42] self-start sm:self-auto"
                  asChild
                >
                  <Link href="/admin/payments">
                    <span className="inline-flex items-center gap-1">
                      View Payments <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </Link>
                </Button>
              </CardHeader>
              <CardContent className="pt-2">
                {isDonationsLoading ? (
                  <Skeleton className="h-60 w-full rounded-xl" />
                ) : monthlyDonationsData.length === 0 ? (
                  <div className="h-56 rounded-2xl border border-dashed border-[#DCE7F5] bg-[#EFF6FF]/40 flex items-center justify-center text-sm text-[#52647D]">
                    No donation records available yet.
                  </div>
                ) : (
                  <div className="space-y-5">
                    <div className="h-60 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart
                          data={monthlyDonationsData}
                          margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
                        >
                          <defs>
                            <linearGradient
                              id="donationBlueGradient"
                              x1="0"
                              y1="0"
                              x2="0"
                              y2="1"
                            >
                              <stop
                                offset="5%"
                                stopColor="#1769AA"
                                stopOpacity={0.28}
                              />
                              <stop
                                offset="95%"
                                stopColor="#3B82C4"
                                stopOpacity={0.02}
                              />
                            </linearGradient>
                          </defs>
                          <CartesianGrid
                            strokeDasharray="3 3"
                            vertical={false}
                            stroke="#DCE7F5"
                          />
                          <XAxis
                            dataKey="month"
                            tick={{ fill: "#52647D", fontSize: 12 }}
                            axisLine={false}
                            tickLine={false}
                          />
                          <YAxis
                            tick={{ fill: "#52647D", fontSize: 12 }}
                            axisLine={false}
                            tickLine={false}
                            tickFormatter={(val) =>
                              `₹${Number(val).toLocaleString()}`
                            }
                          />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: "#FFFFFF",
                              borderColor: "#DCE7F5",
                              borderRadius: "12px",
                              boxShadow: "0 10px 30px rgba(8,29,66,0.12)",
                              fontSize: "12px",
                            }}
                            formatter={(value: any) => [
                              `₹${Number(value).toLocaleString()}`,
                              "Donations",
                            ]}
                          />
                          <Area
                            type="monotone"
                            dataKey="amount"
                            stroke="#1769AA"
                            strokeWidth={2.5}
                            fillOpacity={1}
                            fill="url(#donationBlueGradient)"
                            animationDuration={700}
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>

                    {donationsByProgram.length > 0 && (
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-[#EFF6FF]">
                        {donationsByProgram.map((item) => (
                          <div
                            key={item.name}
                            className="rounded-xl bg-[#EFF6FF]/60 border border-[#DCE7F5] px-3.5 py-2.5"
                          >
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#1769AA]">
                              {item.name}
                            </p>
                            <p className="font-heading text-base font-bold text-[#081D42] mt-0.5">
                              ₹{item.amount.toLocaleString()}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Program Participation Overview */}
            <Card className="rounded-2xl border-[#DCE7F5] bg-[#FFFFFF] shadow-sm">
              <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2">
                <div>
                  <CardTitle className="font-heading text-lg font-bold text-[#081D42]">
                    Program Overview by Category
                  </CardTitle>
                  <p className="text-xs text-[#52647D] mt-0.5">
                    Distribution of RootSpring Foundation&apos;s active initiatives
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-xs text-[#1769AA] hover:text-[#081D42] self-start sm:self-auto"
                  asChild
                >
                  <Link href="/admin/programs">
                    <span className="inline-flex items-center gap-1">
                      Manage Programs <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </Link>
                </Button>
              </CardHeader>
              <CardContent className="pt-2">
                {isProgramsLoading ? (
                  <Skeleton className="h-52 w-full rounded-xl" />
                ) : programCategoryData.length === 0 ? (
                  <div className="h-48 rounded-2xl border border-dashed border-[#DCE7F5] bg-[#EFF6FF]/40 flex items-center justify-center text-sm text-[#52647D]">
                    No programs created yet.
                  </div>
                ) : (
                  <div className="h-52 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={programCategoryData}
                        margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          vertical={false}
                          stroke="#DCE7F5"
                        />
                        <XAxis
                          dataKey="category"
                          tick={{ fill: "#52647D", fontSize: 12 }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <YAxis
                          allowDecimals={false}
                          tick={{ fill: "#52647D", fontSize: 12 }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "#FFFFFF",
                            borderColor: "#DCE7F5",
                            borderRadius: "12px",
                            boxShadow: "0 10px 30px rgba(8,29,66,0.12)",
                            fontSize: "12px",
                          }}
                          formatter={(value: any) => [value, "Programs"]}
                        />
                        <Bar
                          dataKey="count"
                          fill="#1769AA"
                          radius={[8, 8, 0, 0]}
                          maxBarSize={48}
                          animationDuration={700}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right 4 Columns: Recent Activity Timeline */}
          <Card className="xl:col-span-4 rounded-2xl border-[#DCE7F5] bg-[#FFFFFF] shadow-sm flex flex-col">
            <CardHeader className="pb-3 border-b border-[#EFF6FF]">
              <CardTitle className="font-heading text-lg font-bold text-[#081D42]">
                Recent Activity
              </CardTitle>
              <p className="text-xs text-[#52647D]">
                Latest verified submissions, donations, blogs &amp; events
              </p>
            </CardHeader>
            <CardContent className="pt-5 flex-1">
              {activityTimeline.length === 0 ? (
                <p className="text-sm text-[#52647D] py-8 text-center">
                  No recent activity recorded yet.
                </p>
              ) : (
                <div className="relative space-y-5 before:absolute before:left-[15px] before:top-2 before:bottom-2 before:w-px before:bg-[#DCE7F5]">
                  {activityTimeline.map((item) => {
                    const Icon =
                      item.kind === "donation"
                        ? IndianRupee
                        : item.kind === "message"
                          ? Mail
                          : item.kind === "blog"
                            ? FileText
                            : CalendarDays;
                    const relativeTime =
                      item.timestamp > 0
                        ? formatDistanceToNow(new Date(item.timestamp), {
                            addSuffix: true,
                          })
                        : "Recorded";

                    return (
                      <Link key={item.id} href={item.href}>
                        <a className="group relative flex items-start gap-3.5 pl-0.5 rounded-xl p-1.5 -m-1.5 hover:bg-[#EFF6FF]/60 transition-colors">
                          <div className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EFF6FF] border border-[#3B82C4]/30 text-[#1769AA] group-hover:bg-[#081D42] group-hover:text-white transition-colors">
                            <Icon className="h-3.5 w-3.5" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold text-[#081D42] group-hover:text-[#1769AA] transition-colors">
                              {item.title}
                            </p>
                            <p className="text-xs text-[#52647D] truncate mt-0.5">
                              {item.detail}
                            </p>
                            <p className="text-[11px] text-[#3B82C4] font-medium mt-1">
                              {relativeTime}
                            </p>
                          </div>
                        </a>
                      </Link>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </section>

        {/* 4. Quick Actions Section */}
        <section aria-label="Quick actions" className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-heading text-xl font-bold text-[#081D42]">
                Quick Actions
              </h2>
              <p className="text-xs text-[#52647D]">
                Jump directly to content management and outreach workflows
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {QUICK_ACTIONS.map((action) => {
              const Icon = action.icon;
              return (
                <Link key={action.label} href={action.href}>
                  <a className="group flex items-center gap-3.5 rounded-2xl border border-[#DCE7F5] bg-[#FFFFFF] p-4 shadow-xs hover:shadow-[0_12px_28px_rgba(8,29,66,0.08)] hover:border-[#3B82C4] hover:-translate-y-0.5 transition-all duration-200">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#1769AA] group-hover:bg-[#1769AA] group-hover:text-white transition-colors">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-heading text-sm font-bold text-[#081D42] truncate group-hover:text-[#1769AA] transition-colors">
                        {action.label}
                      </p>
                      <p className="text-xs text-[#52647D] truncate">
                        {action.subtitle}
                      </p>
                    </div>
                    <PlusCircle className="h-4 w-4 text-[#3B82C4] opacity-70 group-hover:opacity-100 shrink-0" />
                  </a>
                </Link>
              );
            })}
          </div>
        </section>

        {/* 5. Recent Content Section */}
        <section aria-label="Recent content" className="space-y-4">
          <div>
            <h2 className="font-heading text-xl font-bold text-[#081D42]">
              Recent Content
            </h2>
            <p className="text-xs text-[#52647D]">
              Live records synced directly with the public RootSpring Foundation website
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Programs */}
            <Card className="rounded-2xl border-[#DCE7F5] bg-[#FFFFFF] shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3 border-b border-[#EFF6FF]">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#1769AA]">
                    <Compass className="h-4 w-4" />
                  </div>
                  <CardTitle className="font-heading text-base font-bold text-[#081D42]">
                    Recent Programs
                  </CardTitle>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-xs text-[#1769AA] hover:text-[#081D42]"
                  asChild
                >
                  <Link href="/admin/programs">
                    <span className="flex items-center">
                      View All <ArrowRight className="h-3.5 w-3.5 ml-1" />
                    </span>
                  </Link>
                </Button>
              </CardHeader>
              <CardContent className="pt-4">
                {isProgramsLoading ? (
                  <SkeletonList />
                ) : programsError ? (
                  <p className="text-sm text-destructive">
                    Failed to load programs.
                  </p>
                ) : programs.length > 0 ? (
                  <ul className="space-y-3">
                    {programs.slice(0, 4).map((program) => (
                      <li
                        key={program.id}
                        className="flex items-center gap-3 rounded-xl p-2 -mx-2 hover:bg-[#EFF6FF]/60 transition-colors"
                      >
                        {program.image ? (
                          <img
                            src={program.image}
                            alt={program.title}
                            className="h-11 w-14 rounded-lg object-cover border border-[#DCE7F5] shrink-0"
                          />
                        ) : (
                          <div className="h-11 w-14 rounded-lg bg-[#EFF6FF] border border-[#DCE7F5] flex items-center justify-center text-[#1769AA] shrink-0">
                            <Compass className="h-4 w-4" />
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="font-medium text-sm text-[#081D42] truncate">
                            {program.title}
                          </p>
                          <p className="text-xs text-[#52647D] truncate">
                            {program.category}
                          </p>
                        </div>
                        <span className="rounded-full bg-[#EFF6FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#1769AA] shrink-0">
                          {program.programStatus || "Active"}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-[#52647D]">
                    No programs found yet.
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Recent Blog Posts */}
            <Card className="rounded-2xl border-[#DCE7F5] bg-[#FFFFFF] shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3 border-b border-[#EFF6FF]">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#1769AA]">
                    <FileText className="h-4 w-4" />
                  </div>
                  <CardTitle className="font-heading text-base font-bold text-[#081D42]">
                    Recent Blog Posts
                  </CardTitle>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-xs text-[#1769AA] hover:text-[#081D42]"
                  asChild
                >
                  <Link href="/admin/blog">
                    <span className="flex items-center">
                      View All <ArrowRight className="h-3.5 w-3.5 ml-1" />
                    </span>
                  </Link>
                </Button>
              </CardHeader>
              <CardContent className="pt-4">
                {isBlogLoading ? (
                  <SkeletonList />
                ) : blogError ? (
                  <p className="text-sm text-destructive">Failed to load blog.</p>
                ) : blogPosts.length > 0 ? (
                  <ul className="space-y-3">
                    {blogPosts.slice(0, 4).map((post) => (
                      <li
                        key={post.id}
                        className="flex items-center gap-3 rounded-xl p-2 -mx-2 hover:bg-[#EFF6FF]/60 transition-colors"
                      >
                        {post.image ? (
                          <img
                            src={post.image}
                            alt={post.title}
                            className="h-11 w-14 rounded-lg object-cover border border-[#DCE7F5] shrink-0"
                          />
                        ) : (
                          <div className="h-11 w-14 rounded-lg bg-[#EFF6FF] border border-[#DCE7F5] flex items-center justify-center text-[#1769AA] shrink-0">
                            <FileText className="h-4 w-4" />
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="font-medium text-sm text-[#081D42] truncate">
                            {post.title}
                          </p>
                          <p className="text-xs text-[#52647D] truncate">
                            {post.category || "Article"}
                            {post.publishedAt
                              ? ` · ${new Date(post.publishedAt).toLocaleDateString()}`
                              : ""}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-[#52647D]">No blog posts yet.</p>
                )}
              </CardContent>
            </Card>

            {/* Recent Team Members */}
            <Card className="rounded-2xl border-[#DCE7F5] bg-[#FFFFFF] shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3 border-b border-[#EFF6FF]">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#1769AA]">
                    <Users className="h-4 w-4" />
                  </div>
                  <CardTitle className="font-heading text-base font-bold text-[#081D42]">
                    Recent Team Members
                  </CardTitle>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-xs text-[#1769AA] hover:text-[#081D42]"
                  asChild
                >
                  <Link href="/admin/about">
                    <span className="flex items-center">
                      View All <ArrowRight className="h-3.5 w-3.5 ml-1" />
                    </span>
                  </Link>
                </Button>
              </CardHeader>
              <CardContent className="pt-4">
                {isStaffLoading ? (
                  <SkeletonList />
                ) : staffError ? (
                  <p className="text-sm text-destructive">
                    Failed to load team members.
                  </p>
                ) : staff.length > 0 ? (
                  <ul className="space-y-3">
                    {staff.slice(0, 4).map((member) => (
                      <li
                        key={member.id}
                        className="flex items-center gap-3 rounded-xl p-2 -mx-2 hover:bg-[#EFF6FF]/60 transition-colors"
                      >
                        {member.image ? (
                          <img
                            src={member.image}
                            alt={member.name}
                            className="h-11 w-11 rounded-full object-cover object-top border border-[#DCE7F5] shrink-0"
                          />
                        ) : (
                          <div className="h-11 w-11 rounded-full bg-[#081D42] text-white text-xs font-bold flex items-center justify-center shrink-0">
                            {(member.name?.[0] || "R").toUpperCase()}
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="font-medium text-sm text-[#081D42] truncate">
                            {member.name}
                          </p>
                          <p className="text-xs text-[#1769AA] font-medium truncate">
                            {member.role}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-[#52647D]">
                    No team members yet.
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Recent Projects */}
            <Card className="rounded-2xl border-[#DCE7F5] bg-[#FFFFFF] shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3 border-b border-[#EFF6FF]">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#1769AA]">
                    <FolderKanban className="h-4 w-4" />
                  </div>
                  <CardTitle className="font-heading text-base font-bold text-[#081D42]">
                    Recent Projects
                  </CardTitle>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-xs text-[#1769AA] hover:text-[#081D42]"
                  asChild
                >
                  <Link href="/admin/projects">
                    <span className="flex items-center">
                      View All <ArrowRight className="h-3.5 w-3.5 ml-1" />
                    </span>
                  </Link>
                </Button>
              </CardHeader>
              <CardContent className="pt-4">
                {isProjectsLoading ? (
                  <SkeletonList />
                ) : projectsError ? (
                  <p className="text-sm text-destructive">
                    Failed to load projects.
                  </p>
                ) : projects.length > 0 ? (
                  <ul className="space-y-3">
                    {projects.slice(0, 4).map((project) => (
                      <li
                        key={project.id}
                        className="flex items-center gap-3 rounded-xl p-2 -mx-2 hover:bg-[#EFF6FF]/60 transition-colors"
                      >
                        {project.image ? (
                          <img
                            src={project.image}
                            alt={project.title}
                            className="h-11 w-14 rounded-lg object-cover border border-[#DCE7F5] shrink-0"
                          />
                        ) : (
                          <div className="h-11 w-14 rounded-lg bg-[#EFF6FF] border border-[#DCE7F5] flex items-center justify-center text-[#1769AA] shrink-0">
                            <FolderKanban className="h-4 w-4" />
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="font-medium text-sm text-[#081D42] truncate">
                            {project.title}
                          </p>
                          <p className="text-xs text-[#52647D] capitalize truncate">
                            {project.category}
                          </p>
                        </div>
                        <span className="text-xs text-[#52647D] shrink-0 hidden sm:inline">
                          {project.duration}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-[#52647D]">
                    No projects created yet.
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </section>
      </div>
    </AdminLayout>
  );
}

function SkeletonList() {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <Skeleton className="h-11 w-14 rounded-lg" />
        <div className="space-y-1.5 flex-1">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-3 w-1/2" />
        </div>
      </div>
      <div className="flex items-center gap-3">
        <Skeleton className="h-11 w-14 rounded-lg" />
        <div className="space-y-1.5 flex-1">
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-3 w-1/3" />
        </div>
      </div>
    </div>
  );
}
