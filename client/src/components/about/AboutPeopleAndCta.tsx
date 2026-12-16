import { useState } from "react";
import { Link } from "wouter";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Building2,
  Instagram,
  Linkedin,
  Mail,
  ShieldCheck,
  Users,
} from "lucide-react";
import type { Partner, Staff, Trustee } from "@shared/schema";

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

  const advisoryBoard = trustees.filter((t) =>
    (t.category || "").toLowerCase().includes("advisory")
  );
  const leadershipBoard = trustees.filter(
    (t) => !(t.category || "").toLowerCase().includes("advisory")
  );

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

          {team.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
              {team.map((member, index) => (
                <motion.article
                  key={member.id || index}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: index * 0.08 }}
                  className="group rounded-2xl bg-[#FFFFFF] border border-[#DCE7F5] shadow-sm hover:shadow-[0_18px_40px_rgba(8,29,66,0.10)] overflow-hidden transition-all duration-300"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-[#EFF6FF]">
                    <SafeAvatarImage
                      src={member.image}
                      alt={member.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    {(member.email || member.linkedin || member.instagram) && (
                      <div className="absolute inset-0 bg-[#081D42]/85 flex items-center justify-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        {member.email && (
                          <a
                            href={`mailto:${member.email}`}
                            aria-label={`Email ${member.name}`}
                            className="h-10 w-10 rounded-full bg-[#FFFFFF] text-[#081D42] hover:bg-[#EFF6FF] flex items-center justify-center transition-colors"
                          >
                            <Mail className="h-4 w-4" />
                          </a>
                        )}
                        {member.linkedin && (
                          <a
                            href={member.linkedin}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${member.name} LinkedIn`}
                            className="h-10 w-10 rounded-full bg-[#FFFFFF] text-[#081D42] hover:bg-[#EFF6FF] flex items-center justify-center transition-colors"
                          >
                            <Linkedin className="h-4 w-4" />
                          </a>
                        )}
                        {member.instagram && (
                          <a
                            href={member.instagram}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${member.name} Instagram`}
                            className="h-10 w-10 rounded-full bg-[#FFFFFF] text-[#081D42] hover:bg-[#EFF6FF] flex items-center justify-center transition-colors"
                          >
                            <Instagram className="h-4 w-4" />
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="p-6">
                    <h3 className="font-heading text-xl font-bold text-[#081D42]">
                      {member.name}
                    </h3>
                    <p className="font-heading text-sm font-semibold text-[#1769AA] mt-0.5 mb-3">
                      {member.role}
                    </p>
                    <p className="font-sans text-sm leading-relaxed text-[#52647D]">
                      {member.bio}
                    </p>
                  </div>
                </motion.article>
              ))}
            </div>
          ) : (
            <div className="max-w-3xl mx-auto rounded-2xl border border-dashed border-[#DCE7F5] bg-[#EFF6FF]/60 p-8 text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#FFFFFF] border border-[#DCE7F5] text-[#1769AA]">
                <Users className="h-5 w-5" aria-hidden="true" />
              </div>
              <p className="font-heading text-base font-semibold text-[#081D42]">
                Team Profiles Updating
              </p>
              <p className="mt-1 font-sans text-sm text-[#52647D]">
                Verified team member profiles will appear here once published
                through the Admin Dashboard.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* SECTION 10 – ADVISORY BOARD & PARTNERS */}
      <section className="py-20 md:py-28 bg-[#EFF6FF]">
        <div className="container mx-auto px-4 md:px-6 space-y-16">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5 }}
            className="text-center max-w-2xl mx-auto"
          >
            <p className="font-heading text-xs font-bold uppercase tracking-[0.2em] text-[#1769AA] mb-3">
              Governance &amp; Alliances
            </p>
            <h2 className="font-heading text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#081D42]">
              Guided by Experience. Strengthened by Collaboration.
            </h2>
          </motion.div>

          {/* Advisory Board & Leadership Split */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 max-w-6xl mx-auto">
            {/* Advisory Board */}
            <div className="rounded-3xl bg-[#FFFFFF] border border-[#DCE7F5] p-6 sm:p-8 shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#1769AA]">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="font-heading text-xl font-bold text-[#081D42]">
                  Advisory Board
                </h3>
              </div>

              {advisoryBoard.length > 0 ? (
                <div className="space-y-4">
                  {advisoryBoard.map((advisor) => (
                    <div
                      key={advisor.id}
                      className="flex items-start gap-4 rounded-2xl border border-[#DCE7F5] bg-[#EFF6FF]/40 p-4"
                    >
                      <div className="h-16 w-16 shrink-0 rounded-xl overflow-hidden border border-[#DCE7F5]">
                        <SafeAvatarImage
                          src={advisor.image}
                          alt={advisor.name}
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h4 className="font-heading text-base font-bold text-[#081D42]">
                              {advisor.name}
                            </h4>
                            <p className="font-heading text-xs font-semibold text-[#1769AA]">
                              {advisor.role}
                            </p>
                          </div>
                          {advisor.linkedin && (
                            <a
                              href={advisor.linkedin}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`${advisor.name} LinkedIn`}
                              className="text-[#52647D] hover:text-[#1769AA]"
                            >
                              <Linkedin className="h-4 w-4" />
                            </a>
                          )}
                        </div>
                        <p className="mt-1.5 font-sans text-sm text-[#52647D]">
                          {advisor.bio}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-[#DCE7F5] bg-[#EFF6FF]/40 p-6 text-center font-sans text-sm text-[#52647D]">
                  No verified Advisory Board profiles published yet.
                </div>
              )}
            </div>

            {/* Leadership */}
            <div className="rounded-3xl bg-[#FFFFFF] border border-[#DCE7F5] p-6 sm:p-8 shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#1769AA]">
                  <Users className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="font-heading text-xl font-bold text-[#081D42]">
                  Leadership
                </h3>
              </div>

              {leadershipBoard.length > 0 ? (
                <div className="space-y-4">
                  {leadershipBoard.map((leader) => (
                    <div
                      key={leader.id}
                      className="flex items-start gap-4 rounded-2xl border border-[#DCE7F5] bg-[#EFF6FF]/40 p-4"
                    >
                      <div className="h-16 w-16 shrink-0 rounded-xl overflow-hidden border border-[#DCE7F5]">
                        <SafeAvatarImage
                          src={leader.image}
                          alt={leader.name}
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h4 className="font-heading text-base font-bold text-[#081D42]">
                              {leader.name}
                            </h4>
                            <p className="font-heading text-xs font-semibold text-[#1769AA]">
                              {leader.role}
                            </p>
                          </div>
                          {leader.linkedin && (
                            <a
                              href={leader.linkedin}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`${leader.name} LinkedIn`}
                              className="text-[#52647D] hover:text-[#1769AA]"
                            >
                              <Linkedin className="h-4 w-4" />
                            </a>
                          )}
                        </div>
                        <p className="mt-1.5 font-sans text-sm text-[#52647D]">
                          {leader.bio}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-[#DCE7F5] bg-[#EFF6FF]/40 p-6 text-center font-sans text-sm text-[#52647D]">
                  Verified Leadership profiles will be displayed here once added
                  in the Admin Dashboard.
                </div>
              )}
            </div>
          </div>

          {/* Supporting Organisations and Partners */}
          <div className="max-w-6xl mx-auto rounded-3xl bg-[#FFFFFF] border border-[#DCE7F5] p-6 sm:p-8 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#1769AA]">
                  <Building2 className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="font-heading text-xl font-bold text-[#081D42]">
                  Supporting Organisations &amp; Partners
                </h3>
              </div>
              <Link href="/contact">
                <a className="font-heading text-sm font-semibold text-[#1769AA] hover:text-[#081D42] inline-flex items-center gap-1.5">
                  <span>Partner With Us</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </Link>
            </div>

            {partners.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
                {partners.map((partner) => (
                  <a
                    key={partner.id}
                    href={partner.website || "#"}
                    target={partner.website ? "_blank" : undefined}
                    rel={partner.website ? "noopener noreferrer" : undefined}
                    className="rounded-2xl border border-[#DCE7F5] bg-[#EFF6FF]/35 p-5 flex flex-col items-center text-center gap-3 hover:border-[#3B82C4] transition-colors"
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
                      <p className="font-sans text-xs text-[#52647D]">
                        {partner.category}
                      </p>
                    </div>
                  </a>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-[#DCE7F5] bg-[#EFF6FF]/40 p-6 text-center font-sans text-sm text-[#52647D]">
                Verified supporting organisations and institutional partners
                will appear here once published.
              </div>
            )}
          </div>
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
