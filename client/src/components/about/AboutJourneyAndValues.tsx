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
    variant: "featured" as const,
  },
  {
    number: "02",
    icon: Eye,
    title: "Transparency",
    description:
      "Maintaining accountability and openness across every initiative and partnership.",
    variant: "soft" as const,
  },
  {
    number: "03",
    icon: ShieldCheck,
    title: "Compassion",
    description:
      "Understanding and supporting community needs with empathy and dignity.",
    variant: "outline" as const,
  },
  {
    number: "04",
    icon: Handshake,
    title: "Collaboration",
    description:
      "Working together with local leaders and partners to create meaningful impact.",
    variant: "soft" as const,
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
      <section className="py-20 md:py-28 bg-[#EFF6FF]">
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Editorial Intro Column */}
            <motion.div
              className="lg:col-span-4 lg:sticky lg:top-28 space-y-4"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.5 }}
            >
              <p className="font-heading text-xs font-bold uppercase tracking-[0.2em] text-[#1769AA]">
                Our Principles
              </p>
              <h2 className="font-heading text-3xl sm:text-4xl font-bold leading-tight text-[#081D42]">
                The Values That Drive Us.
              </h2>
              <p className="font-sans text-base leading-relaxed text-[#52647D]">
                Every program, partnership, and community initiative is anchored
                in four foundational commitments.
              </p>
            </motion.div>

            {/* Varied Editorial Grid */}
            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {CORE_VALUES.map((val, index) => {
                const Icon = val.icon;
                const isFeatured = val.variant === "featured";
                const isOutline = val.variant === "outline";
                return (
                  <motion.div
                    key={val.title}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.45, delay: index * 0.08 }}
                    className={`group rounded-2xl p-7 transition-all duration-300 ${
                      isFeatured
                        ? "sm:col-span-2 bg-[#081D42] text-[#FFFFFF] shadow-[0_18px_40px_rgba(8,29,66,0.14)]"
                        : isOutline
                          ? "bg-transparent border-2 border-[#3B82C4]/35 hover:bg-[#FFFFFF] hover:border-[#1769AA]"
                          : "bg-[#FFFFFF] border border-[#DCE7F5] shadow-sm hover:shadow-md hover:-translate-y-0.5"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4 mb-5">
                      <div
                        className={`flex h-12 w-12 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-105 ${
                          isFeatured
                            ? "bg-[#1769AA] text-[#FFFFFF]"
                            : "bg-[#EFF6FF] text-[#1769AA] border border-[#DCE7F5]"
                        }`}
                      >
                        <Icon className="h-6 w-6" aria-hidden="true" />
                      </div>
                      <span
                        className={`font-heading text-sm font-bold tracking-widest ${
                          isFeatured ? "text-[#3B82C4]" : "text-[#3B82C4]"
                        }`}
                      >
                        {val.number}
                      </span>
                    </div>

                    <h3
                      className={`font-heading text-xl font-bold mb-2 ${
                        isFeatured ? "text-[#FFFFFF]" : "text-[#081D42]"
                      }`}
                    >
                      {val.title}
                    </h3>
                    <p
                      className={`font-sans text-sm sm:text-base leading-relaxed ${
                        isFeatured ? "text-[#EFF6FF]/85" : "text-[#52647D]"
                      }`}
                    >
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
