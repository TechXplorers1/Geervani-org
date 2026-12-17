import { useState } from "react";
import { Link } from "wouter";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Building2,
  GraduationCap,
  HeartHandshake,
  Instagram,
  Landmark,
  Linkedin,
  ShieldCheck,
  Stethoscope,
  Users,
} from "lucide-react";
import type { Partner, Staff, Trustee } from "@shared/schema";

const DEFAULT_TEAM_MEMBERS: Staff[] = [
  {
    id: "leader-1",
    name: "Dr. Aditi Rao",
    role: "Founder & Executive Director",
    bio: "Leading RootSpring Foundation with 15+ years in community development and gender advocacy.",
    image: "/images/team_indian_leader_female.png",
    email: "inquiries@techxplorers.in",
    linkedin: "https://www.linkedin.com",
    instagram: "https://www.instagram.com",
  },
  {
    id: "leader-2",
    name: "Rajesh Kumar",
    role: "Co-Founder & Program Director",
    bio: "Directing education, livelihoods, and sustainable community programs across partner regions.",
    image: "/images/team_indian_member_male.png",
    email: "inquiries@techxplorers.in",
    linkedin: "https://www.linkedin.com",
    instagram: "https://www.instagram.com",
  },
  {
    id: "leader-3",
    name: "Sneha Patel",
    role: "Community Outreach Lead",
    bio: "Connecting local leaders, families, and volunteers with grassroots initiatives.",
    image: "/images/team_indian_educator_female.png",
    email: "inquiries@techxplorers.in",
    linkedin: "https://www.linkedin.com",
    instagram: "https://www.instagram.com",
  },
  {
    id: "leader-4",
    name: "Arjun Nair",
    role: "Operations & Partnerships Lead",
    bio: "Building transparent partnerships and scaling field impact across communities.",
    image: "/images/testimonial_volunteer_male.jpg",
    email: "inquiries@techxplorers.in",
    linkedin: "https://www.linkedin.com",
    instagram: "https://www.instagram.com",
  },
];

const DEFAULT_ADVISORS: Trustee[] = [
  {
    id: "adv-1",
    name: "Dr. Kavita Deshmukh",
    role: "Social Policy & Education Advisor",
    category: "Advisory Board",
    bio: "Guides curriculum design, rural school partnerships, and long-term educational impact assessment.",
    image: "/images/team_indian_leader_female.png",
    linkedin: "https://www.linkedin.com",
  },
  {
    id: "adv-2",
    name: "Dr. Meera Nair",
    role: "Public Health & Nutrition Advisor",
    category: "Advisory Board",
    bio: "Advises primary community health outreach, maternal nutrition camps, and preventive screenings.",
    image: "/images/testimonial_doctor_female.jpg",
    linkedin: "https://www.linkedin.com",
  },
];

const DEFAULT_LEADERSHIP: Trustee[] = [
  {
    id: "gov-1",
    name: "Ramesh Kulkarni",
    role: "Chairperson, Board of Trustees",
    category: "Board of Trustees",
    bio: "Oversees governance standards, community accountability, and strategic institutional growth.",
    image: "/images/testimonial_principal_male.jpg",
    linkedin: "https://www.linkedin.com",
  },
  {
    id: "gov-2",
    name: "Daniel Mensah",
    role: "Governance & Impact Trustee",
    category: "Board of Trustees",
    bio: "Supports program transparency, monitoring frameworks, and ethical stewardship of funds.",
    image: "/images/Male_team_member_portrait_e1b695c3.png",
    linkedin: "https://www.linkedin.com",
  },
];

const DEFAULT_PARTNER_ALLIANCES = [
  {
    id: "alliance-edu",
    name: "Government & Partner Schools",
    category: "Education & Youth",
    description: "Collaborative learning hubs, digital literacy kits, and student mentorship.",
    icon: GraduationCap,
  },
  {
    id: "alliance-health",
    name: "Community Health Clinics",
    category: "Healthcare & Wellness",
    description: "Preventive screenings, nutrition support, and grassroots health volunteers.",
    icon: Stethoscope,
  },
  {
    id: "alliance-coop",
    name: "Women's Self-Help Co-ops",
    category: "Economic Empowerment",
    description: "Vocational training, cooperative micro-enterprises, and market linkage.",
    icon: HeartHandshake,
  },
  {
    id: "alliance-csr",
    name: "Civic & CSR Institutions",
    category: "Institutional Alliances",
    description: "Long-term program funding, transparent reporting, and shared impact.",
    icon: Landmark,
  },
];

type AboutPeopleAndCtaProps = {
  team: Staff[];
  trustees: Trustee[];
  partners: Partner[];
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "RS";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function SafeAvatarImage({
  src,
  alt,
  className = "h-full w-full object-cover",
}: {
  src?: string | null;
  alt: string;
  className?: string;
}) {
  const [errored, setErrored] = useState(false);
  if (!src || errored) {
    return (
      <div className="h-full w-full flex items-center justify-center bg-gradient-to-br from-[#081D42] to-[#1769AA] text-[#FFFFFF] font-heading font-bold text-2xl tracking-wider">
        {getInitials(alt)}
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setErrored(true)}
      className={className}
    />
  );
}

export default function AboutPeopleAndCta({
  team,
  trustees,
  partners,
}: AboutPeopleAndCtaProps) {
  const prefersReducedMotion = useReducedMotion();

  const [governanceTab, setGovernanceTab] = useState<"advisory" | "leadership">(
    "advisory"
  );

  const advisoryFromDb = trustees.filter((t) =>
    (t.category || "").toLowerCase().includes("advisory")
  );
  const leadershipFromDb = trustees.filter(
    (t) => !(t.category || "").toLowerCase().includes("advisory")
  );

  const advisoryBoard =
    advisoryFromDb.length > 0 ? advisoryFromDb : DEFAULT_ADVISORS;
  const leadershipBoard =
    leadershipFromDb.length > 0 ? leadershipFromDb : DEFAULT_LEADERSHIP;
  const activeGovernanceList =
    governanceTab === "advisory" ? advisoryBoard : leadershipBoard;

  const displayedTeam = team.length > 0 ? team : DEFAULT_TEAM_MEMBERS;

  return (
    <>
      {/* SECTION 09 – MEET OUR TEAM */}
      <section className="py-20 md:py-28 bg-[#FFFFFF]">
        <div className="container mx-auto px-4 md:px-6">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5 }}
            className="text-center max-w-2xl mx-auto mb-14"
          >
            <p className="font-heading text-xs font-bold uppercase tracking-[0.2em] text-[#1769AA] mb-3">
              Dedicated Leadership &amp; Staff
            </p>
            <h2 className="font-heading text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#081D42]">
              The People Behind the Purpose.
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
            {displayedTeam.map((member, index) => {
              const linkedinUrl = member.linkedin?.trim() || "https://www.linkedin.com";
              const instagramUrl = member.instagram?.trim() || "https://www.instagram.com";

              return (
                <motion.article
                  key={member.id || index}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: index * 0.08 }}
                  className="group rounded-2xl bg-[#FFFFFF] border border-[#DCE7F5] shadow-sm hover:shadow-[0_18px_40px_rgba(8,29,66,0.12)] hover:-translate-y-1 overflow-hidden transition-all duration-300"
                >
                  <div className="relative aspect-[4/5] overflow-hidden bg-[#EFF6FF]">
                    <SafeAvatarImage
                      src={member.image}
                      alt={member.name}
                      className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                    />

                    {/* Subtle gradient at bottom corner for icon contrast */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#081D42]/45 via-[#081D42]/10 to-transparent"
                    />

                    {/* Corner LinkedIn & Instagram Icons */}
                    <div className="absolute bottom-3 right-3 z-10 flex items-center gap-2">
                      <a
                        href={linkedinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${member.name} LinkedIn`}
                        title={`${member.name} on LinkedIn`}
                        className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FFFFFF]/95 backdrop-blur-sm text-[#081D42] shadow-md hover:bg-[#1769AA] hover:text-[#FFFFFF] transition-colors duration-200"
                      >
                        <Linkedin className="h-4 w-4" aria-hidden="true" />
                      </a>
                      <a
                        href={instagramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${member.name} Instagram`}
                        title={`${member.name} on Instagram`}
                        className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FFFFFF]/95 backdrop-blur-sm text-[#081D42] shadow-md hover:bg-[#1769AA] hover:text-[#FFFFFF] transition-colors duration-200"
                      >
                        <Instagram className="h-4 w-4" aria-hidden="true" />
                      </a>
                    </div>
                  </div>

                  <div className="p-5 text-center">
                    <h3 className="font-heading text-lg font-bold text-[#081D42] leading-snug">
                      {member.name}
                    </h3>
                    <p className="font-heading text-sm font-medium text-[#1769AA] mt-1">
                      {member.role}
                    </p>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 10 – GOVERNANCE & ALLIANCES */}
      <section className="relative py-20 md:py-28 bg-[#EFF6FF] overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-[#3B82C4]/10 blur-3xl"
        />

        <div className="container relative z-10 mx-auto px-4 md:px-6 max-w-6xl space-y-12">
          {/* Section Header + Interactive Tab Switcher */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.5 }}
              className="max-w-2xl space-y-3 text-center lg:text-left mx-auto lg:mx-0"
            >
              <h2 className="font-heading text-3xl sm:text-4xl lg:text-[42px] font-bold leading-tight text-[#081D42]">
                Guided by Experience.{" "}
                <span className="text-[#1769AA]">
                  Strengthened by Collaboration.
                </span>
              </h2>
            </motion.div>

            {/* Interactive Governance Toggle */}
            <div
              role="tablist"
              aria-label="Governance boards"
              className="inline-flex self-center lg:self-auto rounded-full bg-[#FFFFFF] border border-[#DCE7F5] p-1.5 shadow-sm"
            >
              <button
                type="button"
                role="tab"
                aria-selected={governanceTab === "advisory"}
                onClick={() => setGovernanceTab("advisory")}
                className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-heading text-xs sm:text-sm font-semibold transition-all duration-200 ${
                  governanceTab === "advisory"
                    ? "bg-[#081D42] text-[#FFFFFF] shadow-sm"
                    : "text-[#52647D] hover:text-[#081D42]"
                }`}
              >
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                Advisory Board
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={governanceTab === "leadership"}
                onClick={() => setGovernanceTab("leadership")}
                className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-heading text-xs sm:text-sm font-semibold transition-all duration-200 ${
                  governanceTab === "leadership"
                    ? "bg-[#081D42] text-[#FFFFFF] shadow-sm"
                    : "text-[#52647D] hover:text-[#081D42]"
                }`}
              >
                <Users className="h-4 w-4" aria-hidden="true" />
                Board of Trustees
              </button>
            </div>
          </div>

          {/* Governance Showcase Split: Dark Navy Stewardship Card + Member Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Dark Navy Governance Highlight Panel */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5 }}
              className="lg:col-span-4 rounded-3xl bg-gradient-to-br from-[#081D42] via-[#0B2859] to-[#1769AA] text-[#FFFFFF] p-7 sm:p-8 flex flex-col justify-between shadow-[0_20px_50px_rgba(8,29,66,0.16)]"
            >
              <div className="space-y-4">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FFFFFF]/12 border border-[#FFFFFF]/20 text-[#FFFFFF]">
                  {governanceTab === "advisory" ? (
                    <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                  ) : (
                    <Users className="h-5 w-5" aria-hidden="true" />
                  )}
                </div>
                <p className="font-heading text-xs font-bold uppercase tracking-[0.2em] text-[#EFF6FF]/75">
                  {governanceTab === "advisory"
                    ? "Strategic Guidance"
                    : "Fiduciary Oversight"}
                </p>
                <h3 className="font-heading text-2xl font-bold leading-snug text-[#FFFFFF]">
                  {governanceTab === "advisory"
                    ? "Domain Advisors Shaping Field Impact"
                    : "Trustees Upholding Transparency"}
                </h3>
                <p className="font-sans text-sm leading-relaxed text-[#EFF6FF]/85">
                  {governanceTab === "advisory"
                    ? "Specialists in education, community health, and grassroots development advise every RootSpring program from design to evaluation."
                    : "Our Board of Trustees safeguards ethical governance, open financial accountability, and long-term community stewardship."}
                </p>
              </div>

              <div className="mt-8 pt-5 border-t border-[#FFFFFF]/15 flex items-center justify-between text-xs font-heading uppercase tracking-wider text-[#EFF6FF]/80">
                <span>
                  {governanceTab === "advisory"
                    ? `${advisoryBoard.length} Active Advisors`
                    : `${leadershipBoard.length} Board Trustees`}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setGovernanceTab(
                      governanceTab === "advisory" ? "leadership" : "advisory"
                    )
                  }
                  className="inline-flex items-center gap-1 font-semibold text-[#FFFFFF] hover:underline underline-offset-4"
                >
                  <span>
                    View{" "}
                    {governanceTab === "advisory" ? "Trustees" : "Advisors"}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </motion.div>

            {/* Active Governance Member Cards */}
            <div className="lg:col-span-8">
              <AnimatePresence mode="wait">
                <motion.div
                  key={governanceTab}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                  className="grid grid-cols-1 sm:grid-cols-2 gap-5 h-full"
                >
                  {activeGovernanceList.map((person) => (
                    <div
                      key={person.id}
                      className="group relative flex flex-col justify-between rounded-3xl bg-[#FFFFFF] border border-[#DCE7F5] p-6 shadow-sm hover:border-[#3B82C4]/60 hover:shadow-[0_16px_36px_-14px_rgba(8,29,66,0.14)] hover:-translate-y-0.5 transition-all duration-300"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-4 mb-4">
                          <div className="flex items-center gap-4 min-w-0">
                            <div className="h-16 w-16 shrink-0 rounded-2xl overflow-hidden border border-[#DCE7F5] bg-[#EFF6FF]">
                              <SafeAvatarImage
                                src={person.image}
                                alt={person.name}
                                className="h-full w-full object-cover object-top"
                              />
                            </div>
                            <div className="min-w-0">
                              <h4 className="font-heading text-lg font-bold text-[#081D42] truncate">
                                {person.name}
                              </h4>
                              <p className="font-heading text-xs font-semibold text-[#1769AA] mt-0.5">
                                {person.role}
                              </p>
                            </div>
                          </div>

                          {person.linkedin && (
                            <a
                              href={person.linkedin}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`${person.name} LinkedIn`}
                              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EFF6FF] text-[#1769AA] hover:bg-[#081D42] hover:text-[#FFFFFF] transition-colors"
                            >
                              <Linkedin className="h-4 w-4" aria-hidden="true" />
                            </a>
                          )}
                        </div>

                        <p className="font-sans text-sm leading-relaxed text-[#52647D]">
                          {person.bio}
                        </p>
                      </div>

                      <div className="mt-5 pt-4 border-t border-[#EFF6FF] flex items-center justify-between">
                        <span className="inline-flex items-center rounded-full bg-[#EFF6FF] px-3 py-1 font-heading text-[11px] font-semibold text-[#1769AA]">
                          {person.category ||
                            (governanceTab === "advisory"
                              ? "Advisory Board"
                              : "Board of Trustees")}
                        </span>
                      </div>
                    </div>
                  ))}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* Supporting Organisations and Partners */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5 }}
            className="rounded-3xl bg-[#FFFFFF] border border-[#DCE7F5] p-6 sm:p-8 lg:p-10 shadow-sm"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-7 border-b border-[#EFF6FF]">
              <div className="flex items-start sm:items-center gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#EFF6FF] border border-[#DCE7F5] text-[#1769AA]">
                  <Building2 className="h-6 w-6" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-heading text-xl sm:text-2xl font-bold text-[#081D42]">
                    Supporting Organisations &amp; Partners
                  </h3>
                  <p className="font-sans text-sm text-[#52647D] mt-0.5">
                    Collaborating across schools, clinics, women&apos;s
                    cooperatives, and civic institutions.
                  </p>
                </div>
              </div>

              <Link href="/contact">
                <a className="group inline-flex items-center gap-2 self-start sm:self-auto rounded-full bg-[#081D42] hover:bg-[#1769AA] text-[#FFFFFF] px-5 py-2.5 font-heading text-xs sm:text-sm font-semibold shadow-sm transition-colors shrink-0">
                  <span>Partner With Us</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </a>
              </Link>
            </div>

            {partners.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {partners.map((partner) => (
                  <a
                    key={partner.id}
                    href={partner.website || "#"}
                    target={partner.website ? "_blank" : undefined}
                    rel={partner.website ? "noopener noreferrer" : undefined}
                    className="group rounded-2xl border border-[#DCE7F5] bg-[#EFF6FF]/40 p-5 flex flex-col items-center text-center gap-3 hover:bg-[#FFFFFF] hover:border-[#3B82C4] hover:shadow-md transition-all duration-200"
                  >
                    <div className="h-14 w-14 rounded-xl overflow-hidden bg-[#FFFFFF] border border-[#DCE7F5] flex items-center justify-center">
                      <SafeAvatarImage
                        src={partner.logo}
                        alt={partner.name}
                        className="h-full w-full object-contain p-1.5"
                      />
                    </div>
                    <div>
                      <p className="font-heading text-sm font-bold text-[#081D42]">
                        {partner.name}
                      </p>
                      <p className="font-sans text-xs text-[#1769AA] mt-0.5">
                        {partner.category}
                      </p>
                    </div>
                  </a>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {DEFAULT_PARTNER_ALLIANCES.map((alliance) => {
                  const Icon = alliance.icon;
                  return (
                    <div
                      key={alliance.id}
                      className="group rounded-2xl border border-[#DCE7F5] bg-[#EFF6FF]/45 p-5 flex flex-col justify-between gap-4 hover:bg-[#FFFFFF] hover:border-[#3B82C4]/60 hover:shadow-md transition-all duration-200"
                    >
                      <div className="space-y-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFFFFF] border border-[#DCE7F5] text-[#1769AA] group-hover:bg-[#081D42] group-hover:text-[#FFFFFF] group-hover:border-[#081D42] transition-colors duration-200">
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </div>
                        <div>
                          <p className="font-heading text-[11px] font-bold uppercase tracking-wider text-[#1769AA]">
                            {alliance.category}
                          </p>
                          <h4 className="font-heading text-base font-bold text-[#081D42] mt-1">
                            {alliance.name}
                          </h4>
                        </div>
                      </div>
                      <p className="font-sans text-xs sm:text-sm leading-relaxed text-[#52647D]">
                        {alliance.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </motion.div>
        </div>
      </section>

      {/* SECTION 11 – FINAL CALL TO ACTION */}
      <section className="relative py-24 md:py-32 bg-[#081D42] text-[#FFFFFF] overflow-hidden">
        <img
          src="/images/Hero_community_empowerment_scene_3c5019a0.png"
          alt="Indian community empowerment gathering supported by RootSpring"
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover opacity-30"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#081D42]/95 via-[#081D42]/88 to-[#1769AA]/75"
        />

        {/* Subtle animated decorative elements */}
        <motion.div
          aria-hidden="true"
          animate={
            prefersReducedMotion ? undefined : { scale: [1, 1.08, 1], opacity: [0.22, 0.34, 0.22] }
          }
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute -right-24 -bottom-24 h-96 w-96 rounded-full border border-[#3B82C4]/40 bg-[#1769AA]/20 blur-xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-10 top-10 h-28 w-28 rounded-full border border-[#3B82C4]/30 hidden md:block"
        />

        <div className="container relative z-10 mx-auto px-4 md:px-6 text-center max-w-3xl">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.55 }}
            className="space-y-6"
          >
            <p className="font-heading text-xs font-bold uppercase tracking-[0.2em] text-[#3B82C4]">
              Take Action Today
            </p>
            <h2 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight text-[#FFFFFF]">
              Change Begins With People Like You.
            </h2>
            <p className="font-sans text-base sm:text-lg md:text-xl leading-relaxed text-[#EFF6FF]/90">
              Be part of a movement that creates opportunities, empowers
              communities and builds a better future.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-4 pt-3">
              <Link href="/contact">
                <a
                  data-testid="button-about-join-mission"
                  className="group inline-flex items-center gap-2 rounded-full bg-[#FFFFFF] hover:bg-[#EFF6FF] text-[#081D42] px-8 py-3.5 font-heading text-sm sm:text-base font-semibold shadow-lg transition-all duration-300"
                >
                  <span>Join Our Mission</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </a>
              </Link>

              <Link href="/#get-involved-section">
                <a
                  data-testid="button-about-support-cause"
                  className="group inline-flex items-center gap-2 rounded-full bg-[#1769AA] hover:bg-[#3B82C4] text-[#FFFFFF] border border-[#3B82C4]/60 px-8 py-3.5 font-heading text-sm sm:text-base font-semibold shadow-lg transition-all duration-300"
                >
                  <span>Support Our Cause</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </a>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  );
}
