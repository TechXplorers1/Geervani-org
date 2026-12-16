import { Link } from "wouter";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { ArrowDownRight, ArrowRight, Quote, Sparkles } from "lucide-react";

type AboutHeroAndStoryProps = {
  storyBody?: string;
  heroSubtitle?: string;
};

export default function AboutHeroAndStory({
  storyBody,
  heroSubtitle,
}: AboutHeroAndStoryProps) {
  const prefersReducedMotion = useReducedMotion();
  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const imageY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? ["0%", "0%"] : ["0%", "14%"]
  );

  const scrollToStory = () => {
    document
      .getElementById("our-story")
      ?.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
  };

  return (
    <>
      {/* SECTION 01 – ABOUT HERO */}
      <section
        ref={heroRef}
        className="relative min-h-[78vh] md:min-h-[84vh] flex items-end overflow-hidden bg-[#081D42] pt-28 pb-16 md:pb-24"
      >
        {/* Full-width parallax editorial community photograph */}
        <motion.div
          aria-hidden="true"
          style={{ y: imageY }}
          className="absolute inset-0 -top-8 -bottom-8"
        >
          <img
            src="/images/about-rootspring-community.jpg"
            alt="RootSpring volunteers collaborating with rural Indian women and students in a learning center"
            className="h-full w-full object-cover"
          />
        </motion.div>

        {/* Dark-blue editorial overlays */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#081D42]/95 via-[#081D42]/80 to-[#081D42]/45"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#081D42] via-transparent to-[#081D42]/45"
        />

        {/* Subtle decorative corner glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 top-1/4 h-80 w-80 rounded-full bg-[#3B82C4]/20 blur-3xl"
        />

        <div className="container relative z-10 mx-auto px-4 md:px-6">
          <div className="max-w-3xl space-y-6">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="inline-flex items-center gap-2 rounded-full bg-[#1769AA]/45 border border-[#3B82C4]/50 px-4 py-1.5 backdrop-blur-sm"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#EFF6FF]" aria-hidden="true" />
              <span className="font-heading text-[11px] font-bold uppercase tracking-[0.2em] text-[#EFF6FF]">
                ABOUT ROOTSPRING
              </span>
            </motion.div>

            <motion.h1
              initial={prefersReducedMotion ? false : { opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.08 }}
              className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.1] tracking-tight text-[#FFFFFF]"
            >
              Together, We Grow. Together, We Transform.
            </motion.h1>

            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.16 }}
              className="font-sans text-lg md:text-xl leading-relaxed text-[#EFF6FF]/90 max-w-2xl"
            >
              Building stronger communities through gender equality, education,
              empowerment and sustainable development.
            </motion.p>

            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.24 }}
              className="flex flex-wrap items-center gap-4 pt-2"
            >
              <button
                type="button"
                onClick={scrollToStory}
                data-testid="button-about-discover-story"
                className="group inline-flex items-center gap-2 rounded-full bg-[#FFFFFF] hover:bg-[#EFF6FF] text-[#081D42] px-7 py-3.5 font-heading text-sm sm:text-base font-semibold shadow-lg transition-all duration-300"
              >
                <span>Discover Our Story</span>
                <ArrowDownRight
                  className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5"
                  aria-hidden="true"
                />
              </button>

              <Link href="/#get-involved-section">
                <a
                  data-testid="button-about-get-involved"
                  className="group inline-flex items-center gap-2 rounded-full bg-[#1769AA] hover:bg-[#3B82C4] text-[#FFFFFF] border border-[#3B82C4]/60 px-7 py-3.5 font-heading text-sm sm:text-base font-semibold shadow-lg transition-all duration-300"
                >
                  <span>Get Involved</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </a>
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* SECTION 02 – WHO WE ARE */}
      <section
        id="our-story"
        className="py-20 md:py-28 bg-[#FFFFFF] scroll-mt-20 overflow-hidden"
      >
        <div className="container mx-auto px-4 md:px-6">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5 }}
            className="max-w-3xl mb-12 md:mb-16"
          >
            <h2 className="font-heading text-3xl sm:text-4xl lg:text-[42px] font-bold leading-tight tracking-tight text-[#081D42]">
              More Than an Organisation. A Movement for Change.
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Left: Asymmetrical documentary photograph with floating highlight */}
            <motion.div
              className="lg:col-span-6 relative"
              initial={prefersReducedMotion ? false : { opacity: 0, x: -24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.55 }}
            >
              <div className="group relative rounded-2xl overflow-hidden border border-[#DCE7F5] shadow-[0_20px_50px_rgba(8,29,66,0.10)] bg-[#EFF6FF]">
                <img
                  src="/images/volunteer-split-bg.jpg"
                  alt="RootSpring NGO volunteers working side-by-side with rural Indian community members"
                  loading="lazy"
                  className="w-full aspect-[4/3] object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
              </div>

              {/* Floating organisational highlight */}
              <div className="mt-4 sm:mt-0 sm:absolute sm:-bottom-6 sm:right-6 max-w-xs rounded-2xl bg-[#081D42] text-[#FFFFFF] p-5 shadow-xl border border-[#3B82C4]/35">
                <p className="font-heading text-[11px] font-bold uppercase tracking-[0.18em] text-[#3B82C4]">
                  Grassroots Focus
                </p>
                <p className="mt-1.5 font-heading text-sm font-semibold leading-snug text-[#FFFFFF]">
                  {heroSubtitle ||
                    "Community Advocacy for Gender and Development"}
                </p>
              </div>
            </motion.div>

            {/* Right: Editorial Story */}
            <motion.div
              className="lg:col-span-6 space-y-6 lg:pl-4"
              initial={prefersReducedMotion ? false : { opacity: 0, x: 24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.55 }}
            >
              <div className="inline-flex items-center gap-2 rounded-full bg-[#EFF6FF] border border-[#DCE7F5] px-3.5 py-1.5">
                <span className="h-2 w-2 rounded-full bg-[#1769AA]" />
                <span className="font-heading text-[11px] font-bold uppercase tracking-[0.18em] text-[#1769AA]">
                  OUR STORY
                </span>
              </div>

              <h3 className="font-heading text-2xl sm:text-3xl font-bold leading-snug text-[#081D42]">
                Creating Opportunities. Empowering Communities.
              </h3>

              <p className="font-sans text-base md:text-[17px] leading-relaxed text-[#52647D]">
                {storyBody ||
                  "RootSpring Foundation was born from a simple yet enduring conviction: true social transformation cannot be gifted from afar—it must be nurtured from the grassroots up."}
              </p>

              <p className="font-sans text-base leading-relaxed text-[#52647D]">
                Through dedicated work in gender equality, youth development,
                community health, and economic empowerment, RootSpring partners
                directly with local leaders, families, and volunteers to build
                self-reliant communities with lasting opportunities.
              </p>

              {/* Editorial Highlighted Quote */}
              <blockquote className="relative rounded-2xl bg-[#EFF6FF] border-l-4 border-[#1769AA] px-6 py-5">
                <Quote
                  className="h-6 w-6 text-[#3B82C4] mb-2"
                  aria-hidden="true"
                />
                <p className="font-heading text-base sm:text-lg font-medium leading-relaxed text-[#081D42]">
                  “Lasting change begins when communities are trusted as the
                  authors of their own progress—equipped with education,
                  dignity, and equal opportunity.”
                </p>
              </blockquote>
            </motion.div>
          </div>
        </div>
      </section>
    </>
  );
}
