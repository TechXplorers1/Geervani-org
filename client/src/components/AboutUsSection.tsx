import { useState } from "react";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Lightbulb,
  Sprout,
  TrendingUp,
} from "lucide-react";

type AboutTabKey = "history" | "mission" | "vision";

interface AboutTabItem {
  key: AboutTabKey;
  label: string;
  content: string;
}

const ABOUT_TABS: AboutTabItem[] = [
  {
    key: "history",
    label: "Our History",
    content:
      "RootSpring Foundation began with dedicated community advocates partnering directly with rural families across India. Over the years, those grassroots efforts have grown into enduring programs for education, women's empowerment, and community health.",
  },
  {
    key: "mission",
    label: "Our Mission",
    content:
      "Our mission is to expand equal opportunity for underserved communities through accessible education, women-led livelihood support, and community-driven healthcare initiatives delivered with full transparency and measurable local impact.",
  },
  {
    key: "vision",
    label: "Our Vision",
    content:
      "We envision resilient, inclusive communities where every child learns with dignity, every woman leads with confidence, and locally anchored development creates lasting progress for generations to come.",
  },
];

const KEY_HIGHLIGHTS = [
  "Empowering communities through sustainable development.",
  "Creating equal opportunities through education and social initiatives.",
  "Building stronger communities through transparent and impactful programs.",
];

export default function AboutUsSection() {
  const [activeTab, setActiveTab] = useState<AboutTabKey>("history");
  const currentTab =
    ABOUT_TABS.find((tab) => tab.key === activeTab) ?? ABOUT_TABS[0];

  return (
    <section
      id="about-us-section"
      className="relative py-16 md:py-24 bg-[#FFFFFF] overflow-hidden"
    >
      {/* Subtle decorative blue dot pattern */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-8 bottom-12 w-36 h-36 opacity-30 hidden md:block"
        style={{
          backgroundImage:
            "radial-gradient(#3B82C4 1.5px, transparent 1.5px)",
          backgroundSize: "14px 14px",
        }}
      />

      <div className="container mx-auto px-4 md:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Left Side – Layered NGO Collage Card */}
          <motion.div
            className="lg:col-span-6 relative"
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Outer decorative blue dot grid on bottom-left */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-6 bottom-6 w-20 h-32 opacity-40 hidden sm:block"
              style={{
                backgroundImage:
                  "radial-gradient(#3B82C4 1.5px, transparent 1.5px)",
                backgroundSize: "10px 10px",
              }}
            />

            <div className="relative z-10 mx-auto max-w-[520px] rounded-3xl bg-[#FFFFFF] p-5 sm:p-7 shadow-[0_20px_60px_rgba(8,29,66,0.10)] border border-[#3B82C4]/15">
              {/* Top & middle overlapping collage */}
              <div className="relative pb-6">
                {/* Inner blue dot grid behind bottom-left of first photo */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-0 top-[56%] w-28 h-24 opacity-45"
                  style={{
                    backgroundImage:
                      "radial-gradient(#3B82C4 1.5px, transparent 1.5px)",
                    backgroundSize: "9px 9px",
                  }}
                />

                {/* Top-left rectangular NGO volunteers portrait */}
                <div className="relative z-10 w-[62%] aspect-[3/4] rounded-xl overflow-hidden bg-[#EFF6FF] shadow-md">
                  <img
                    src="/images/about-collage-volunteers.jpg"
                    alt="RootSpring NGO volunteers smiling outdoors in a rural Indian community garden"
                    width={864}
                    height={1152}
                    loading="lazy"
                    className="w-full h-full object-cover object-top"
                  />
                </div>

                {/* Top-right experience badge */}
                <div className="absolute right-0 top-5 sm:top-7 z-20 rounded-xl bg-[#EFF6FF] border border-[#3B82C4]/30 px-3.5 py-2.5 sm:px-4 sm:py-3 shadow-sm">
                  <div className="flex items-center gap-2.5">
                    <span className="font-heading font-extrabold text-2xl sm:text-3xl leading-none tracking-tight text-[#1769AA]">
                      29+
                    </span>
                    <span className="font-heading text-[11px] sm:text-xs font-semibold leading-tight text-[#081D42]">
                      Years of
                      <br />
                      experience
                    </span>
                  </div>
                </div>

                {/* Middle-left overlapping award badge */}
                <div className="absolute -left-2 sm:-left-3 top-[46%] z-30 rounded-xl bg-[#081D42] text-[#FFFFFF] px-3.5 py-2.5 shadow-xl border border-[#3B82C4]/30 flex items-center gap-2.5 max-w-[210px] sm:max-w-[230px]">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#1769AA]/30 text-[#93C5FD]">
                    <Award className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="font-sans text-[11px] sm:text-xs font-medium leading-snug text-[#FFFFFF]">
                    2024 – We are the best award winner
                  </span>
                </div>

                {/* Bottom-right overlapping arch-top photo */}
                <div className="relative z-20 ml-auto -mt-[42%] w-[54%] aspect-[3/4] rounded-t-full rounded-b-2xl overflow-hidden border-[6px] border-[#FFFFFF] bg-[#EFF6FF] shadow-[0_18px_40px_rgba(8,29,66,0.16)]">
                  <img
                    src="/images/about-collage-educator.jpg"
                    alt="RootSpring community educator holding a sapling and notebook outside a rural Indian center"
                    width={864}
                    height={1152}
                    loading="lazy"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
              </div>

              {/* Bottom decorative blue icon badges */}
              <div className="flex items-center justify-around pt-3 border-t border-[#EFF6FF]">
                <div
                  aria-hidden="true"
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-[#EFF6FF] border border-[#3B82C4]/25 text-[#1769AA] shadow-sm"
                >
                  <TrendingUp className="h-5 w-5" />
                </div>
                <div
                  aria-hidden="true"
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-[#EFF6FF] border border-[#3B82C4]/25 text-[#1769AA] shadow-sm"
                >
                  <Lightbulb className="h-5 w-5" />
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Side – About Content */}
          <motion.div
            className="lg:col-span-6 space-y-6"
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Small Label */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EFF6FF] border border-[#3B82C4]/25">
              <Sprout className="h-4 w-4 text-[#1769AA]" aria-hidden="true" />
              <span className="text-xs font-heading font-bold uppercase tracking-[0.16em] text-[#1769AA]">
                ABOUT US
              </span>
            </div>

            {/* Main Heading */}
            <h2 className="font-heading font-bold text-3xl sm:text-4xl lg:text-[42px] leading-[1.18] tracking-tight text-[#081D42]">
              Growing Together. Creating Lasting Change.
            </h2>

            {/* Supporting Paragraph */}
            <p className="font-sans text-base md:text-[17px] leading-relaxed text-[#52647D]">
              RootSpring is committed to creating meaningful change by empowering
              communities through education, women&apos;s development,
              healthcare, and sustainable initiatives. Together, we build
              opportunities for a brighter and more inclusive future.
            </p>

            {/* Interactive Tabs */}
            <div className="pt-1">
              <div
                role="tablist"
                aria-label="About RootSpring"
                className="inline-flex flex-wrap items-center gap-2 border-b border-[#3B82C4]/15 pb-3 w-full"
              >
                {ABOUT_TABS.map((tab) => {
                  const isActive = tab.key === activeTab;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-controls={`about-tabpanel-${tab.key}`}
                      id={`about-tab-${tab.key}`}
                      onClick={() => setActiveTab(tab.key)}
                      className={`px-5 py-2 rounded-full text-sm font-heading font-semibold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1769AA] ${
                        isActive
                          ? "bg-[#EFF6FF] text-[#081D42] shadow-sm border border-[#3B82C4]/30"
                          : "bg-transparent text-[#52647D] hover:text-[#1769AA] hover:bg-[#EFF6FF]/60 border border-transparent"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 min-h-[84px]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentTab.key}
                    role="tabpanel"
                    id={`about-tabpanel-${currentTab.key}`}
                    aria-labelledby={`about-tab-${currentTab.key}`}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.22, ease: "easeOut" }}
                    className="rounded-xl bg-[#EFF6FF]/70 border border-[#3B82C4]/15 px-4 py-3.5"
                  >
                    <p className="font-sans text-sm md:text-[15px] leading-relaxed text-[#52647D]">
                      {currentTab.content}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            {/* Key Highlights */}
            <ul className="space-y-3 pt-1">
              {KEY_HIGHLIGHTS.map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#EFF6FF]">
                    <CheckCircle2
                      className="h-4 w-4 text-[#1769AA]"
                      aria-hidden="true"
                    />
                  </span>
                  <span className="font-sans text-sm md:text-[15px] font-medium text-[#081D42]/90">
                    {item}
                  </span>
                </li>
              ))}
            </ul>

            {/* Call-to-Action */}
            <div className="pt-2">
              <Link href="/about">
                <a
                  data-testid="button-about-explore-more"
                  className="group inline-flex items-center gap-2.5 rounded-full bg-[#081D42] hover:bg-[#1769AA] text-[#FFFFFF] px-7 py-3.5 text-sm md:text-base font-heading font-semibold shadow-md hover:shadow-lg transition-all duration-300"
                >
                  <span>Explore More</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </a>
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
