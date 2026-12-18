import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Briefcase,
  Linkedin,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import type { Trustee } from "@shared/schema";

type GovernanceTab = "advisory" | "trustees";

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");
}

function ProfilePhoto({
  src,
  alt,
  className,
}: {
  src?: string;
  alt: string;
  className?: string;
}) {
  const [errored, setErrored] = useState(false);

  useEffect(() => {
    setErrored(false);
  }, [src]);

  if (!src || !src.trim() || errored) {
    return (
      <div className="h-full w-full flex items-center justify-center bg-gradient-to-br from-[#081D42] to-[#1769AA] text-[#FFFFFF] font-heading font-bold text-3xl tracking-wider">
        {getInitials(alt) || "RS"}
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

type GovernanceLeadershipSectionProps = {
  trustees: Trustee[];
};

export default function GovernanceLeadershipSection({
  trustees,
}: GovernanceLeadershipSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const [activeTab, setActiveTab] = useState<GovernanceTab>("advisory");
  const [selectedMember, setSelectedMember] = useState<Trustee | null>(null);

  const publishedMembers = trustees
    .filter((member) => (member.publicationStatus ?? "Published") === "Published")
    .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));

  const advisoryMembers = publishedMembers.filter((member) =>
    (member.category || "").toLowerCase().includes("advisory")
  );
  const trusteeMembers = publishedMembers.filter(
    (member) => !(member.category || "").toLowerCase().includes("advisory")
  );

  const activeMembers =
    activeTab === "advisory" ? advisoryMembers : trusteeMembers;

  useEffect(() => {
    if (!selectedMember) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedMember(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedMember]);

  const getBoardLabel = (member: Trustee) =>
    (member.category || "").toLowerCase().includes("advisory")
      ? "Advisory Board"
      : "Board of Trustees";

  return (
    <>
      <div className="space-y-10">
        {/* Section Header + Centered/Aligned Tab Switcher */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="text-center max-w-3xl mx-auto space-y-4"
        >
          <h2 className="font-heading text-3xl sm:text-4xl lg:text-[42px] font-bold leading-tight tracking-tight text-[#081D42]">
            The People Behind Our Purpose
          </h2>
          <p className="font-sans text-base sm:text-lg leading-relaxed text-[#52647D]">
            Guided by experience, united by a commitment to community
            transformation.
          </p>

          {/* Two Interactive Tabs */}
          <div className="pt-3 flex justify-center">
            <div
              role="tablist"
              aria-label="Leadership boards"
              className="inline-flex rounded-full bg-[#FFFFFF] border border-[#DCE7F5] p-1.5 shadow-sm"
            >
              {[
                {
                  key: "advisory" as const,
                  label: "Advisory Board",
                  icon: ShieldCheck,
                },
                {
                  key: "trustees" as const,
                  label: "Board of Trustees",
                  icon: Users,
                },
              ].map((tab) => {
                const Icon = tab.icon;
                const isSelected = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    data-testid={`tab-leadership-${tab.key}`}
                    onClick={() => setActiveTab(tab.key)}
                    className={`relative inline-flex items-center gap-2 rounded-full px-5 sm:px-6 py-2.5 font-heading text-xs sm:text-sm font-semibold transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1769AA] ${
                      isSelected
                        ? "text-[#FFFFFF]"
                        : "text-[#52647D] hover:text-[#081D42]"
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="governance-active-tab-pill"
                        transition={
                          prefersReducedMotion
                            ? { duration: 0 }
                            : { type: "spring", stiffness: 360, damping: 30 }
                        }
                        className="absolute inset-0 rounded-full bg-gradient-to-r from-[#081D42] to-[#1769AA] shadow-sm"
                        aria-hidden="true"
                      />
                    )}
                    <Icon className="relative z-10 h-4 w-4" aria-hidden="true" />
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </motion.div>

        {/* Active Board Members Grid (3 cols desktop, 2 cols tablet, 1 col mobile) */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            role="tabpanel"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
          >
            {activeMembers.length === 0 ? (
              <div className="max-w-2xl mx-auto rounded-3xl border border-dashed border-[#3B82C4]/35 bg-[#FFFFFF] px-6 py-12 text-center shadow-xs">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EFF6FF] border border-[#DCE7F5] text-[#1769AA]">
                  {activeTab === "advisory" ? (
                    <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                  ) : (
                    <Users className="h-5 w-5" aria-hidden="true" />
                  )}
                </div>
                <p className="font-heading text-lg font-bold text-[#081D42]">
                  {activeTab === "advisory"
                    ? "Advisory Board"
                    : "Board of Trustees"}
                </p>
                <p className="mt-1.5 font-sans text-sm sm:text-base text-[#52647D]">
                  Board member information will be updated soon.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
                {activeMembers.map((member, index) => {
                  const introText = member.shortIntro?.trim() || member.bio;
                  const boardLabel = getBoardLabel(member);

                  return (
                    <motion.article
                      key={member.id}
                      initial={
                        prefersReducedMotion ? false : { opacity: 0, y: 20 }
                      }
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.35,
                        delay: prefersReducedMotion ? 0 : index * 0.06,
                      }}
                      onClick={() => setSelectedMember(member)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setSelectedMember(member);
                        }
                      }}
                      tabIndex={0}
                      role="button"
                      aria-label={`View profile for ${member.name}, ${member.role}`}
                      data-testid={`card-leadership-${member.id}`}
                      className="group cursor-pointer rounded-3xl bg-[#FFFFFF] border border-[#DCE7F5] shadow-sm hover:shadow-[0_20px_44px_rgba(8,29,66,0.12)] hover:border-[#3B82C4]/60 hover:-translate-y-1.5 transition-all duration-300 flex flex-col overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1769AA]"
                    >
                      {/* Consistent Portrait Frame */}
                      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EFF6FF]">
                        <ProfilePhoto
                          src={member.image}
                          alt={member.name}
                          className="h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-105"
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#081D42]/30 to-transparent"
                        />
                        <span className="absolute top-3.5 left-3.5 rounded-full bg-[#FFFFFF]/95 backdrop-blur-sm border border-[#DCE7F5] px-3 py-1 font-heading text-[11px] font-semibold text-[#1769AA] shadow-xs">
                          {boardLabel}
                        </span>
                      </div>

                      {/* Card Content */}
                      <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                        <div className="space-y-2">
                          <div>
                            <h3 className="font-heading text-xl font-bold text-[#081D42] leading-snug group-hover:text-[#1769AA] transition-colors">
                              {member.name}
                            </h3>
                            <p className="font-heading text-sm font-semibold text-[#1769AA] mt-0.5">
                              {member.role}
                            </p>
                          </div>

                          <p className="font-sans text-sm leading-relaxed text-[#52647D] line-clamp-3">
                            {introText}
                          </p>
                        </div>

                        <div className="pt-3 border-t border-[#EFF6FF] flex items-center justify-between">
                          <span className="inline-flex items-center gap-1.5 font-heading text-sm font-semibold text-[#081D42] group-hover:text-[#1769AA] transition-colors">
                            <span>View Profile</span>
                            <ArrowRight
                              className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                              aria-hidden="true"
                            />
                          </span>

                          {member.linkedin && member.linkedin.trim() && (
                            <a
                              href={member.linkedin}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              aria-label={`${member.name} on LinkedIn`}
                              className="flex h-8 w-8 items-center justify-center rounded-full bg-[#EFF6FF] text-[#1769AA] hover:bg-[#081D42] hover:text-[#FFFFFF] transition-colors"
                            >
                              <Linkedin className="h-3.5 w-3.5" aria-hidden="true" />
                            </a>
                          )}
                        </div>
                      </div>
                    </motion.article>
                  );
                })}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Biography Modal Popup */}
      <AnimatePresence>
        {selectedMember && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="leadership-modal-name"
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setSelectedMember(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#081D42]/75 backdrop-blur-sm p-4 sm:p-6"
          >
            <motion.div
              initial={
                prefersReducedMotion ? false : { opacity: 0, scale: 0.95, y: 12 }
              }
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={
                prefersReducedMotion ? undefined : { opacity: 0, scale: 0.95, y: 8 }
              }
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-[#FFFFFF] border border-[#DCE7F5] shadow-2xl"
            >
              {/* Top-Right Close Button */}
              <button
                type="button"
                onClick={() => setSelectedMember(null)}
                aria-label="Close biography modal"
                data-testid="button-close-leadership-modal"
                className="absolute top-4 right-4 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-[#EFF6FF] hover:bg-[#081D42] text-[#081D42] hover:text-[#FFFFFF] border border-[#DCE7F5] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1769AA]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>

              <div className="p-6 sm:p-8 space-y-6">
                {/* Profile Header */}
                <div className="flex flex-col sm:flex-row gap-5 sm:gap-6 items-center sm:items-start">
                  <div className="h-40 w-40 sm:h-44 sm:w-40 shrink-0 rounded-2xl overflow-hidden border border-[#DCE7F5] bg-[#EFF6FF] shadow-sm">
                    <ProfilePhoto
                      src={selectedMember.image}
                      alt={selectedMember.name}
                      className="h-full w-full object-cover object-top"
                    />
                  </div>

                  <div className="flex-1 text-center sm:text-left space-y-2 pr-0 sm:pr-8">
                    <span className="inline-flex items-center rounded-full bg-[#EFF6FF] border border-[#DCE7F5] px-3 py-1 font-heading text-xs font-semibold text-[#1769AA]">
                      {getBoardLabel(selectedMember)}
                    </span>

                    <h3
                      id="leadership-modal-name"
                      className="font-heading text-2xl sm:text-3xl font-bold text-[#081D42]"
                    >
                      {selectedMember.name}
                    </h3>

                    <p className="font-heading text-sm sm:text-base font-semibold text-[#1769AA]">
                      {selectedMember.role}
                    </p>

                    {selectedMember.linkedin && selectedMember.linkedin.trim() && (
                      <div className="pt-1">
                        <a
                          href={selectedMember.linkedin}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 rounded-full bg-[#EFF6FF] hover:bg-[#1769AA] text-[#081D42] hover:text-[#FFFFFF] border border-[#DCE7F5] px-3.5 py-1.5 font-heading text-xs font-semibold transition-colors"
                        >
                          <Linkedin className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>LinkedIn Profile</span>
                        </a>
                      </div>
                    )}
                  </div>
                </div>

                {/* Biography */}
                <div className="border-t border-[#EFF6FF] pt-5 space-y-4">
                  <div>
                    <h4 className="font-heading text-xs font-bold uppercase tracking-[0.16em] text-[#1769AA] mb-2">
                      Biography
                    </h4>
                    <p className="font-sans text-sm sm:text-base leading-relaxed text-[#52647D] whitespace-pre-line">
                      {selectedMember.bio}
                    </p>
                  </div>

                  {selectedMember.experience && selectedMember.experience.trim() && (
                    <div className="rounded-2xl bg-[#EFF6FF]/65 border border-[#DCE7F5] p-4 sm:p-5">
                      <div className="flex items-center gap-2 mb-2">
                        <Briefcase
                          className="h-4 w-4 text-[#1769AA]"
                          aria-hidden="true"
                        />
                        <h4 className="font-heading text-xs font-bold uppercase tracking-[0.16em] text-[#081D42]">
                          Professional Experience &amp; Expertise
                        </h4>
                      </div>
                      <p className="font-sans text-sm leading-relaxed text-[#52647D] whitespace-pre-line">
                        {selectedMember.experience}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
