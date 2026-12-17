import { motion, useReducedMotion } from "framer-motion";
import { Eye, HandHeart, Handshake, ShieldCheck } from "lucide-react";

type JourneyMilestone = {
  period: string;
  title: string;
  description: string;
  image?: string;
};

type AboutJourneyAndValuesProps = {
  milestones: JourneyMilestone[];
};

const CORE_VALUES = [
  {
    number: "01",
    icon: HandHeart,
    title: "Empowerment",
    description:
      "Equipping communities with knowledge and opportunities to shape lasting progress.",
  },
  {
    number: "02",
    icon: Eye,
    title: "Transparency",
    description:
      "Maintaining accountability and openness across every initiative and partnership.",
  },
  {
    number: "03",
    icon: ShieldCheck,
    title: "Compassion",
    description:
      "Understanding and supporting community needs with empathy and dignity.",
  },
  {
    number: "04",
    icon: Handshake,
    title: "Collaboration",
    description:
      "Working together with local leaders and partners to create meaningful impact.",
  },
];

export default function AboutJourneyAndValues({
  milestones,
}: AboutJourneyAndValuesProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <>
      {/* SECTION 05 – OUR JOURNEY */}
      <section className="py-20 md:py-28 bg-[#FFFFFF] overflow-hidden">
        <div className="container mx-auto px-4 md:px-6">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5 }}
            className="text-center max-w-2xl mx-auto mb-16"
          >
            <p className="font-heading text-xs font-bold uppercase tracking-[0.2em] text-[#1769AA] mb-3">
              Verified Milestones
            </p>
            <h2 className="font-heading text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#081D42]">
              Our Journey of Creating Change.
            </h2>
          </motion.div>

          {/* Alternating Timeline on Desktop, Vertical on Mobile */}
          <div className="relative max-w-5xl mx-auto">
            {/* Animated Vertical Connecting Line */}
            <motion.div
              aria-hidden="true"
              initial={prefersReducedMotion ? false : { scaleY: 0 }}
              whileInView={{ scaleY: 1 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.9, ease: "easeOut" }}
              style={{ transformOrigin: "top" }}
              className="absolute left-4 md:left-1/2 top-0 bottom-0 w-0.5 md:-translate-x-1/2 bg-gradient-to-b from-[#081D42] via-[#1769AA] to-[#3B82C4]"
            />

            <div className="space-y-12 md:space-y-16">
              {milestones.map((milestone, index) => {
                const isRight = index % 2 === 1;
                return (
                  <motion.div
                    key={`${milestone.period}-${milestone.title}`}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{ duration: 0.5, delay: index * 0.08 }}
                    className={`relative flex flex-col md:flex-row items-start md:items-center gap-6 md:gap-10 ${
                      isRight ? "md:flex-row-reverse" : ""
                    }`}
                  >
                    {/* Node Marker */}
                    <div
                      aria-hidden="true"
                      className="absolute left-4 md:left-1/2 top-6 md:top-1/2 -translate-x-1/2 md:-translate-y-1/2 z-10 flex h-5 w-5 items-center justify-center rounded-full bg-[#FFFFFF] border-4 border-[#1769AA] shadow-sm"
                    />

                    {/* Content Block */}
                    <div
                      className={`w-full md:w-[calc(50%-2.25rem)] pl-12 md:pl-0 ${
                        isRight ? "md:text-left" : "md:text-right"
                      }`}
                    >
                      <span className="inline-block rounded-full bg-[#EFF6FF] border border-[#DCE7F5] px-3.5 py-1 font-heading text-xs font-bold uppercase tracking-wider text-[#1769AA] mb-3">
                        {milestone.period}
                      </span>
                      <h3 className="font-heading text-xl sm:text-2xl font-bold text-[#081D42] mb-2">
                        {milestone.title}
                      </h3>
                      <p className="font-sans text-sm sm:text-base leading-relaxed text-[#52647D]">
                        {milestone.description}
                      </p>
                    </div>

                    {/* Supporting Photograph */}
                    <div className="w-full md:w-[calc(50%-2.25rem)] pl-12 md:pl-0">
                      {milestone.image && (
                        <div className="group overflow-hidden rounded-2xl border border-[#DCE7F5] bg-[#EFF6FF] shadow-sm">
                          <img
                            src={milestone.image}
                            alt={milestone.title}
                            loading="lazy"
                            className="w-full aspect-[16/10] object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                          />
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 06 – OUR CORE VALUES */}
      <section className="relative py-20 md:py-28 bg-[#EFF6FF] overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full bg-[#3B82C4]/10 blur-3xl"
        />

        <div className="container relative z-10 mx-auto px-4 md:px-6 max-w-6xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Editorial Intro Column */}
            <motion.div
              className="lg:col-span-4 space-y-5 text-center lg:text-left"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.5 }}
            >
              <h2 className="font-heading text-3xl sm:text-4xl font-bold leading-tight tracking-tight text-[#081D42]">
                The Values That Drive Us.
              </h2>
              <p className="font-sans text-base leading-relaxed text-[#52647D] max-w-md mx-auto lg:mx-0">
                Every program, partnership, and community initiative is anchored
                in four foundational commitments.
              </p>
              <div className="hidden lg:block h-1 w-14 rounded-full bg-gradient-to-r from-[#081D42] to-[#3B82C4]" />
            </motion.div>

            {/* Balanced 2x2 Grid */}
            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6 auto-rows-fr">
              {CORE_VALUES.map((val, index) => {
                const Icon = val.icon;
                return (
                  <motion.div
                    key={val.title}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.45, delay: index * 0.07 }}
                    className="group relative h-full flex flex-col overflow-hidden rounded-2xl bg-[#FFFFFF] border border-[#DCE7F5] p-6 sm:p-7 shadow-[0_8px_24px_-12px_rgba(8,29,66,0.08)] hover:border-[#3B82C4]/60 hover:shadow-[0_18px_40px_-16px_rgba(8,29,66,0.16)] hover:-translate-y-1 transition-all duration-300"
                  >
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#081D42] via-[#1769AA] to-[#3B82C4] opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    />

                    <div className="flex items-center justify-between gap-4 mb-5">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#EFF6FF] border border-[#DCE7F5] text-[#1769AA] group-hover:bg-[#081D42] group-hover:border-[#081D42] group-hover:text-[#FFFFFF] transition-colors duration-300">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <span className="inline-flex h-7 items-center rounded-full bg-[#EFF6FF] px-2.5 font-heading text-xs font-bold tracking-widest text-[#1769AA]">
                        {val.number}
                      </span>
                    </div>

                    <h3 className="font-heading text-xl font-bold text-[#081D42] mb-2">
                      {val.title}
                    </h3>
                    <p className="font-sans text-sm sm:text-[15px] leading-relaxed text-[#52647D]">
                      {val.description}
                    </p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
