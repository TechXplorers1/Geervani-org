import { motion } from "framer-motion";
import {
  BadgeCheck,
  BarChart3,
  CheckCircle2,
  Download,
  FileText,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ReportItem {
  id: string;
  icon: LucideIcon;
  title: string;
  coverHeading: string;
  year: string;
  desc: string;
  /** Populate with a verified public path (e.g. "/reports/annual-report-2024.pdf") or external URL once uploaded. */
  pdfUrl?: string;
  coverVariant: "navy" | "secondary" | "light";
}

const REPORTS: ReportItem[] = [
  {
    id: "annual-report-2024",
    icon: FileText,
    title: "Annual Report 2024",
    coverHeading: "Annual Report",
    year: "2024",
    desc: "Complete overview of our programs and financial statements.",
    coverVariant: "navy",
  },
  {
    id: "financial-audit-2024",
    icon: ShieldCheck,
    title: "Financial Audit 2024",
    coverHeading: "Financial Audit",
    year: "2024",
    desc: "Third-party audited financial statements.",
    coverVariant: "secondary",
  },
  {
    id: "impact-report-2024",
    icon: BarChart3,
    title: "Impact Report 2024",
    coverHeading: "Impact Report",
    year: "2024",
    desc: "Detailed metrics on beneficiaries and outcomes.",
    coverVariant: "light",
  },
];

const TRUST_BADGES = [
  { icon: CheckCircle2, label: "FCRA Certified" },
  { icon: BadgeCheck, label: "Guidestar Transparency" },
  { icon: ShieldCheck, label: "ISO 9001:2015" },
  { icon: CheckCircle2, label: "80G Tax Exemption" },
];

function DocumentCoverPreview({ report }: { report: ReportItem }) {
  const Icon = report.icon;

  if (report.coverVariant === "navy") {
    return (
      <div className="relative aspect-[3/4] w-full max-w-[230px] rounded-lg bg-[#081D42] text-[#FFFFFF] border border-[#1769AA]/40 shadow-[0_16px_34px_rgba(8,29,66,0.18)] overflow-hidden flex flex-col justify-between p-5 transition-transform duration-500 ease-out group-hover:-translate-y-1.5 group-hover:scale-[1.02]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-[#1769AA]/35"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 bottom-0 w-1.5 bg-[#3B82C4]"
        />

        <div className="relative z-10 flex items-center justify-between gap-2 pl-1.5">
          <img
            src="/logo.png"
            alt=""
            aria-hidden="true"
            className="h-5 w-auto object-contain brightness-0 invert"
          />
          <span className="rounded-full bg-[#1769AA] px-2.5 py-0.5 font-heading text-[10px] font-bold tracking-wider text-[#FFFFFF]">
            {report.year}
          </span>
        </div>

        <div className="relative z-10 pl-1.5 space-y-3 my-auto">
          <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#1769AA]/45 border border-[#3B82C4]/40">
            <Icon className="h-4 w-4 text-[#EFF6FF]" aria-hidden="true" />
          </div>
          <div>
            <p className="font-heading text-[10px] uppercase tracking-[0.2em] text-[#3B82C4] font-semibold">
              RootSpring
            </p>
            <h4 className="font-heading text-xl font-bold leading-snug text-[#FFFFFF] mt-1">
              {report.coverHeading}
            </h4>
          </div>
          <div aria-hidden="true" className="space-y-1.5 pt-1">
            <div className="h-1 w-14 rounded-full bg-[#3B82C4]" />
            <div className="h-1 w-24 rounded-full bg-[#FFFFFF]/20" />
            <div className="h-1 w-20 rounded-full bg-[#FFFFFF]/15" />
          </div>
        </div>

        <div className="relative z-10 pl-1.5 pt-3 border-t border-[#FFFFFF]/15 flex items-center justify-between text-[10px] font-sans text-[#EFF6FF]/75">
          <span>RootSpring Foundation</span>
          <span className="font-heading font-semibold text-[#EFF6FF]">PDF</span>
        </div>
      </div>
    );
  }

  if (report.coverVariant === "secondary") {
    return (
      <div className="relative aspect-[3/4] w-full max-w-[230px] rounded-lg bg-[#FFFFFF] text-[#081D42] border border-[#3B82C4]/30 shadow-[0_16px_34px_rgba(8,29,66,0.12)] overflow-hidden flex flex-col justify-between transition-transform duration-500 ease-out group-hover:-translate-y-1.5 group-hover:scale-[1.02]">
        <div className="bg-[#1769AA] px-5 py-3.5 flex items-center justify-between gap-2">
          <img
            src="/logo.png"
            alt=""
            aria-hidden="true"
            className="h-5 w-auto object-contain brightness-0 invert"
          />
          <span className="rounded-full bg-[#081D42] px-2.5 py-0.5 font-heading text-[10px] font-bold tracking-wider text-[#FFFFFF]">
            {report.year}
          </span>
        </div>

        <div className="px-5 py-4 flex-1 flex flex-col justify-between">
          <div className="space-y-3 my-auto">
            <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#EFF6FF] border border-[#3B82C4]/25">
              <Icon className="h-4 w-4 text-[#1769AA]" aria-hidden="true" />
            </div>
            <div>
              <p className="font-heading text-[10px] uppercase tracking-[0.2em] text-[#1769AA] font-semibold">
                RootSpring
              </p>
              <h4 className="font-heading text-xl font-bold leading-snug text-[#081D42] mt-1">
                {report.coverHeading}
              </h4>
            </div>
            {/* Clean structured ledger lines */}
            <div
              aria-hidden="true"
              className="rounded-md bg-[#EFF6FF] border border-[#3B82C4]/20 p-2.5 space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="h-1.5 w-16 rounded-full bg-[#081D42]/25" />
                <span className="h-1.5 w-8 rounded-full bg-[#1769AA]/45" />
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="h-1.5 w-20 rounded-full bg-[#081D42]/20" />
                <span className="h-1.5 w-6 rounded-full bg-[#3B82C4]/50" />
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="h-1.5 w-14 rounded-full bg-[#081D42]/20" />
                <span className="h-1.5 w-9 rounded-full bg-[#1769AA]/45" />
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-[#3B82C4]/20 flex items-center justify-between text-[10px] font-sans text-[#52647D]">
            <span>RootSpring Foundation</span>
            <span className="font-heading font-semibold text-[#1769AA]">PDF</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative aspect-[3/4] w-full max-w-[230px] rounded-lg bg-[#FFFFFF] text-[#081D42] border border-[#3B82C4]/30 shadow-[0_16px_34px_rgba(8,29,66,0.12)] overflow-hidden flex flex-col justify-between p-5 transition-transform duration-500 ease-out group-hover:-translate-y-1.5 group-hover:scale-[1.02]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#081D42] via-[#1769AA] to-[#3B82C4]"
      />

      <div className="flex items-center justify-between gap-2 pt-1">
        <img
          src="/logo.png"
          alt=""
          aria-hidden="true"
          className="h-5 w-auto object-contain"
        />
        <span className="rounded-full bg-[#EFF6FF] border border-[#3B82C4]/30 px-2.5 py-0.5 font-heading text-[10px] font-bold tracking-wider text-[#081D42]">
          {report.year}
        </span>
      </div>

      <div className="space-y-3 my-auto">
        <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#EFF6FF] border border-[#3B82C4]/25">
          <Icon className="h-4 w-4 text-[#1769AA]" aria-hidden="true" />
        </div>
        <div>
          <p className="font-heading text-[10px] uppercase tracking-[0.2em] text-[#1769AA] font-semibold">
            RootSpring
          </p>
          <h4 className="font-heading text-xl font-bold leading-snug text-[#081D42] mt-1">
            {report.coverHeading}
          </h4>
        </div>
        {/* Subtle editorial bar chart motif */}
        <div
          aria-hidden="true"
          className="flex items-end gap-1.5 h-10 rounded-md bg-[#EFF6FF] border border-[#3B82C4]/20 px-3 py-2"
        >
          <span className="w-2.5 h-3 rounded-t bg-[#3B82C4]/60" />
          <span className="w-2.5 h-5 rounded-t bg-[#1769AA]/75" />
          <span className="w-2.5 h-4 rounded-t bg-[#3B82C4]/70" />
          <span className="w-2.5 h-6 rounded-t bg-[#081D42]" />
          <span className="ml-auto h-1.5 w-10 self-center rounded-full bg-[#1769AA]/35" />
        </div>
      </div>

      <div className="pt-3 border-t border-[#3B82C4]/20 flex items-center justify-between text-[10px] font-sans text-[#52647D]">
        <span>RootSpring Foundation</span>
        <span className="font-heading font-semibold text-[#1769AA]">PDF</span>
      </div>
    </div>
  );
}

export default function TransparencySection() {
  const { toast } = useToast();

  const handleUnavailablePdf = (reportTitle: string) => {
    toast({
      title: `${reportTitle} PDF Unavailable`,
      description:
        "The PDF document has not been uploaded yet. Please contact inquiries@techxplorers.in to request a copy.",
    });
  };

  return (
    <section className="py-20 md:py-28 bg-[#EFF6FF]/55">
      <div className="container mx-auto px-4 md:px-6">
        {/* Editorial Section Header */}
        <motion.div
          className="text-center max-w-2xl mx-auto mb-14 md:mb-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5 }}
        >
          <div className="inline-flex items-center gap-2 rounded-full bg-[#FFFFFF] border border-[#3B82C4]/30 px-3.5 py-1.5 shadow-sm mb-4">
            <ShieldCheck className="h-3.5 w-3.5 text-[#1769AA]" aria-hidden="true" />
            <span className="font-heading text-[11px] font-bold uppercase tracking-[0.18em] text-[#1769AA]">
              Accountability &amp; Governance
            </span>
          </div>

          <h2 className="font-heading font-bold text-3xl md:text-4xl lg:text-[42px] leading-tight tracking-tight text-[#081D42] mb-4">
            Transparency &amp; Reports
          </h2>

          <p className="font-sans text-base md:text-lg text-[#52647D] leading-relaxed">
            We believe in complete transparency and accountability to our donors
            and stakeholders.
          </p>
        </motion.div>

        {/* Three Editorial Document Preview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10 max-w-6xl mx-auto">
          {REPORTS.map((report, idx) => (
            <motion.article
              key={report.id}
              initial={{ opacity: 0, y: 26 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ delay: idx * 0.1, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="group rounded-2xl bg-[#FFFFFF] border border-[#3B82C4]/20 shadow-[0_8px_30px_rgba(8,29,66,0.05)] hover:shadow-[0_20px_50px_rgba(8,29,66,0.11)] hover:-translate-y-1 transition-all duration-300 flex flex-col overflow-hidden"
            >
              {/* Realistic Document Cover Preview Stage */}
              <div className="bg-[#EFF6FF]/75 px-6 pt-8 pb-7 flex items-center justify-center border-b border-[#3B82C4]/15">
                <DocumentCoverPreview report={report} />
              </div>

              {/* Document Details & Action */}
              <div className="p-6 sm:p-7 flex flex-col flex-1">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="inline-flex items-center rounded-full bg-[#EFF6FF] border border-[#3B82C4]/25 px-3 py-0.5 font-heading text-xs font-semibold text-[#1769AA]">
                    {report.year}
                  </span>
                  <span className="font-heading text-[11px] font-semibold uppercase tracking-wider text-[#52647D]">
                    PDF Document
                  </span>
                </div>

                <h3 className="font-heading font-bold text-xl text-[#081D42] mb-2">
                  {report.title}
                </h3>

                <p className="font-sans text-sm leading-relaxed text-[#52647D] flex-1">
                  {report.desc}
                </p>

                <div className="pt-6">
                  {report.pdfUrl ? (
                    <a
                      href={report.pdfUrl}
                      download
                      target="_blank"
                      rel="noopener noreferrer"
                      data-testid={`button-download-${report.id}`}
                      className="w-full h-11 rounded-xl bg-[#081D42] hover:bg-[#1769AA] text-[#FFFFFF] font-heading text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-sm hover:shadow-md transition-all duration-200"
                    >
                      <Download className="h-4 w-4" aria-hidden="true" />
                      <span>Download PDF</span>
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleUnavailablePdf(report.title)}
                      data-testid={`button-download-${report.id}`}
                      className="w-full h-11 rounded-xl bg-[#081D42] hover:bg-[#1769AA] text-[#FFFFFF] font-heading text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-sm hover:shadow-md transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1769AA]"
                    >
                      <Download className="h-4 w-4" aria-hidden="true" />
                      <span>Download PDF</span>
                    </button>
                  )}
                </div>
              </div>
            </motion.article>
          ))}
        </div>

        {/* Horizontal Certifications & Trust Badges Strip */}
        <motion.div
          className="mt-14 md:mt-16 max-w-6xl mx-auto rounded-2xl bg-[#FFFFFF] border border-[#3B82C4]/20 shadow-[0_8px_30px_rgba(8,29,66,0.04)] px-6 py-7 md:px-10"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          <p className="font-heading text-xs font-bold uppercase tracking-[0.18em] text-[#52647D] text-center mb-6">
            Our Certifications &amp; Trust Badges
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-0 lg:divide-x lg:divide-[#3B82C4]/20">
            {TRUST_BADGES.map((badge) => {
              const Icon = badge.icon;
              return (
                <div
                  key={badge.label}
                  className="flex items-center justify-start sm:justify-center gap-3.5 px-4 py-1.5"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EFF6FF] border border-[#3B82C4]/25">
                    <Icon
                      className="h-5 w-5 text-[#1769AA]"
                      aria-hidden="true"
                    />
                  </div>
                  <span className="font-heading text-sm font-semibold text-[#081D42]">
                    {badge.label}
                  </span>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
