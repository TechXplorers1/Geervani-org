import { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { useInView } from "react-intersection-observer";
import CountUp from "react-countup";
import { Compass, Eye, Target } from "lucide-react";
import type { ImpactStat } from "@shared/schema";

type AboutImpactAndMissionProps = {
  impactStats: ImpactStat[];
  verifiedInitiativesCount: number;
  missionText: string;
  visionText: string;
  approachText: string;
};

type PillarKey = "mission" | "vision" | "approach";

export default function AboutImpactAndMission({
  impactStats,
  verifiedInitiativesCount,
  missionText,
  visionText,
  approachText,
}: AboutImpactAndMissionProps) {
  const prefersReducedMotion = useReducedMotion();
  const [activePillar, setActivePillar] = useState<PillarKey>("mission");
  const { ref: statsRef, inView: statsInView } = useInView({
    threshold: 0.25,
    triggerOnce: true,
  });

  const statLookup = (labelMatch: string) =>
    impactStats.find((s) =>
      s.label.toLowerCase().includes(labelMatch.toLowerCase())
    );

  const counterSlots: Array<{
    label: string;
    value: number | null;
    suffix?: string;
    helper: string;
  }> = [
    {
      label: "Lives Impacted",
      value: statLookup("lives")?.value ?? null,
      suffix: statLookup("lives")?.suffix ?? "",
      helper:
        statLookup("lives") != null
          ? "Verified community reach"
          : "Published via annual impact audit",
    },
    {
      label: "Communities Reached",
      value: statLookup("communit")?.value ?? null,
      suffix: statLookup("communit")?.suffix ?? "",
      helper:
        statLookup("communit") != null
          ? "Partner villages & wards"
          : "Published via annual impact audit",
    },
    {
      label: "Active Volunteers",
      value: statLookup("volunteer")?.value ?? null,
      suffix: statLookup("volunteer")?.suffix ?? "",
      helper:
        statLookup("volunteer") != null
          ? "Grassroots changemakers"
          : "Published via annual impact audit",
    },
    {
      label: "Development Initiatives",
      value:
        statLookup("initiative")?.value ??
        statLookup("program")?.value ??
        verifiedInitiativesCount,
      suffix:
        statLookup("initiative")?.suffix ??
        statLookup("program")?.suffix ??
        "",
      helper: "Published active programs",
    },
  ];

  const pillars = [
    {
      key: "mission" as const,
      title: "Our Mission",
      icon: Target,
      text: missionText,
    },
    {
      key: "vision" as const,
      title: "Our Vision",
      icon: Eye,
      text: visionText,
    },
    {
      key: "approach" as const,
      title: "Our Approach",
      icon: Compass,
      text: approachText,
    },
  ];

  const selectedPillar =
    pillars.find((p) => p.key === activePillar) ?? pillars[0];

  return (
    <>
      {/* SECTION 03 – OUR IMPACT IN NUMBERS */}
      <section
        ref={statsRef}
        className="relative py-20 md:py-24 bg-[#081D42] text-[#FFFFFF] overflow-hidden"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/4 h-72 w-72 rounded-full bg-[#1769AA]/25 blur-3xl"
        />

        <div className="container relative z-10 mx-auto px-4 md:px-6">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5 }}
            className="text-center max-w-2xl mx-auto mb-14"
          >
            <p className="font-heading text-xs font-bold uppercase tracking-[0.2em] text-[#3B82C4] mb-3">
              Measurable Transparency
            </p>
            <h2 className="font-heading text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#FFFFFF]">
              Small Actions. Lasting Impact.
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-0 lg:divide-x lg:divide-[#3B82C4]/30">
            {counterSlots.map((item, idx) => (
              <motion.div
                key={item.label}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
                animate={statsInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                className="text-center px-6 py-2"
              >
                <div className="font-heading text-4xl sm:text-5xl font-bold tracking-tight text-[#FFFFFF] mb-2">
                  {item.value !== null ? (
                    statsInView ? (
                      <>
                        {prefersReducedMotion ? (
                          item.value.toLocaleString()
                        ) : (
                          <CountUp
                            start={0}
                            end={item.value}
                            duration={2}
                            separator=","
                            useEasing
                          />
                        )}
                        <span className="text-[#3B82C4]">{item.suffix}</span>
                      </>
                    ) : (
                      <span>0</span>
                    )
                  ) : (
                    <span className="text-[#3B82C4]">—</span>
                  )}
                </div>
                <p className="font-heading text-base font-semibold text-[#EFF6FF]">
                  {item.label}
                </p>
                <p className="mt-1 font-sans text-xs text-[#EFF6FF]/70">
                  {item.helper}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 04 – OUR MISSION, VISION & APPROACH */}
      <section className="py-20 md:py-28 bg-[#EFF6FF]/65">
        <div className="container mx-auto px-4 md:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <p className="font-heading text-xs font-bold uppercase tracking-[0.2em] text-[#1769AA] mb-3">
                Purpose &amp; Strategy
              </p>
              <h2 className="font-heading text-3xl sm:text-4xl font-bold text-[#081D42]">
                Our Mission, Vision &amp; Approach
              </h2>
            </div>

            {/* Interactive tabs */}
            <div
              role="tablist"
              aria-label="Mission, Vision and Approach"
              className="inline-flex flex-wrap gap-2 rounded-full bg-[#FFFFFF] border border-[#DCE7F5] p-1.5 shadow-sm"
            >
              {pillars.map((pillar) => {
                const isSelected = activePillar === pillar.key;
                return (
                  <button
                    key={pillar.key}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActivePillar(pillar.key)}
                    className={`rounded-full px-4 py-2 font-heading text-xs sm:text-sm font-semibold transition-all duration-200 ${
                      isSelected
                        ? "bg-[#081D42] text-[#FFFFFF] shadow-sm"
                        : "text-[#52647D] hover:text-[#1769AA] hover:bg-[#EFF6FF]"
                    }`}
                  >
                    {pillar.title}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Highlighted Active Tab Summary */}
          <div className="mb-10">
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedPillar.key}
                role="tabpanel"
                initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.22 }}
                className="rounded-3xl bg-gradient-to-r from-[#081D42] via-[#0F3168] to-[#1769AA] p-7 md:p-10 text-[#FFFFFF] shadow-lg"
              >
                <div className="flex flex-col md:flex-row md:items-center gap-6">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#FFFFFF]/15 border border-[#FFFFFF]/25">
                    <selectedPillar.icon
                      className="h-7 w-7 text-[#EFF6FF]"
                      aria-hidden="true"
                    />
                  </div>
                  <div>
                    <p className="font-heading text-xs font-bold uppercase tracking-[0.18em] text-[#EFF6FF]/75 mb-1">
                      Guiding Pillar
                    </p>
                    <h3 className="font-heading text-2xl font-bold text-[#FFFFFF] mb-2">
                      {selectedPillar.title}
                    </h3>
                    <p className="font-sans text-base md:text-lg leading-relaxed text-[#EFF6FF]/90 max-w-4xl">
                      {selectedPillar.text}
                    </p>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Three visually distinct interactive panels */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {pillars.map((pillar, index) => {
              const Icon = pillar.icon;
              const isSelected = activePillar === pillar.key;
              return (
                <motion.button
                  key={pillar.key}
                  type="button"
                  onClick={() => setActivePillar(pillar.key)}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: index * 0.08 }}
                  className={`group text-left rounded-2xl p-7 border transition-all duration-300 flex flex-col justify-between ${
                    isSelected
                      ? "bg-[#FFFFFF] border-[#1769AA] shadow-[0_18px_40px_rgba(8,29,66,0.10)] -translate-y-1"
                      : "bg-gradient-to-br from-[#FFFFFF] to-[#EFF6FF]/70 border-[#DCE7F5] hover:border-[#3B82C4] hover:shadow-md hover:-translate-y-0.5"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-6">
                      <div
                        className={`flex h-12 w-12 items-center justify-center rounded-xl transition-colors ${
                          isSelected
                            ? "bg-[#081D42] text-[#FFFFFF]"
                            : "bg-[#EFF6FF] text-[#1769AA] group-hover:bg-[#1769AA] group-hover:text-[#FFFFFF]"
                        }`}
                      >
                        <Icon className="h-6 w-6" aria-hidden="true" />
                      </div>
                      <span className="font-heading text-xs font-bold tracking-widest text-[#3B82C4]">
                        0{index + 1}
                      </span>
                    </div>

                    <h3 className="font-heading text-xl font-bold text-[#081D42] mb-3">
                      {pillar.title}
                    </h3>
                    <p className="font-sans text-sm md:text-[15px] leading-relaxed text-[#52647D]">
                      {pillar.text}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#DCE7F5] flex items-center justify-between text-xs font-heading font-semibold text-[#1769AA]">
                    <span>{isSelected ? "Active View" : "Inspect Pillar"}</span>
                    <span className="h-1.5 w-8 rounded-full bg-[#3B82C4]/40 group-hover:bg-[#1769AA] transition-colors" />
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
