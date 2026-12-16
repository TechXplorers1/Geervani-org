import { motion } from "framer-motion";
import { ArrowRight, Handshake, Users } from "lucide-react";

type VolunteerPartnerSplitSectionProps = {
  onVolunteerClick: () => void;
  onPartnerClick: () => void;
};

export default function VolunteerPartnerSplitSection({
  onVolunteerClick,
  onPartnerClick,
}: VolunteerPartnerSplitSectionProps) {
  return (
    <section
      aria-label="Volunteer and Partner With Us"
      className="w-full overflow-hidden bg-[#081D42]"
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 w-full">
        {/* LEFT PANEL – VOLUNTEER WITH US */}
        <motion.div
          className="group relative min-h-[540px] lg:min-h-[600px] flex items-center overflow-hidden border-b lg:border-b-0 lg:border-r border-[#FFFFFF]/20"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* Full-bleed background image with zoom on hover */}
          <img
            src="/images/volunteer-split-bg.jpg"
            alt="Indian NGO volunteers planting saplings with rural community members"
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />

          {/* Dark navy gradient overlay for crisp text readability */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#081D42]/95 via-[#081D42]/82 to-[#081D42]/65"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#081D42]/70 via-transparent to-[#081D42]/40"
          />

          {/* Content */}
          <div className="relative z-10 w-full px-6 sm:px-10 md:px-14 xl:px-20 py-14 md:py-20 text-left">
            <div className="max-w-xl space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#1769AA]/45 border border-[#3B82C4]/50 px-3.5 py-1.5 backdrop-blur-sm">
                <Users className="h-3.5 w-3.5 text-[#EFF6FF]" aria-hidden="true" />
                <span className="font-heading text-[11px] font-bold uppercase tracking-[0.18em] text-[#EFF6FF]">
                  JOIN OUR COMMUNITY
                </span>
              </div>

              <div className="space-y-2">
                <h2 className="font-heading text-3xl sm:text-4xl lg:text-[42px] font-bold leading-tight tracking-tight text-[#FFFFFF]">
                  Volunteer With Us
                </h2>
                <p className="font-heading text-lg sm:text-xl font-semibold text-[#EFF6FF]">
                  Your Time. Your Skills. Their Brighter Future.
                </p>
              </div>

              <p className="font-sans text-sm sm:text-base leading-relaxed text-[#EFF6FF]/90">
                Become part of a passionate community of changemakers working
                towards education, healthcare and sustainable development. Your
                time, skills and dedication can help create meaningful
                opportunities for underserved communities.
              </p>

              <p className="font-sans text-sm sm:text-[15px] leading-relaxed text-[#EFF6FF]/80">
                Whether you can contribute a few hours or dedicate yourself to a
                long-term initiative, there&apos;s a place for you at RootSpring.
              </p>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={onVolunteerClick}
                  data-testid="button-split-volunteer"
                  className="group/btn inline-flex items-center gap-2.5 rounded-full bg-[#FFFFFF] hover:bg-[#EFF6FF] text-[#081D42] px-7 py-3.5 text-sm sm:text-base font-heading font-semibold shadow-lg hover:shadow-xl transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82C4]"
                >
                  <span>Join Our Team</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-300 group-hover/btn:translate-x-1"
                    aria-hidden="true"
                  />
                </button>
              </div>
            </div>
          </div>
        </motion.div>

        {/* RIGHT PANEL – PARTNER WITH US */}
        <motion.div
          className="group relative min-h-[540px] lg:min-h-[600px] flex items-center overflow-hidden"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* Full-bleed background image with zoom on hover */}
          <img
            src="/images/partner-split-bg.jpg"
            alt="Community leaders and development professionals collaborating at a partnership meeting"
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />

          {/* Dark navy gradient overlay for crisp text readability */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#081D42]/95 via-[#081D42]/82 to-[#081D42]/65"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#081D42]/70 via-transparent to-[#081D42]/40"
          />

          {/* Content */}
          <div className="relative z-10 w-full px-6 sm:px-10 md:px-14 xl:px-20 py-14 md:py-20 text-left">
            <div className="max-w-xl space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#1769AA]/45 border border-[#3B82C4]/50 px-3.5 py-1.5 backdrop-blur-sm">
                <Handshake
                  className="h-3.5 w-3.5 text-[#EFF6FF]"
                  aria-hidden="true"
                />
                <span className="font-heading text-[11px] font-bold uppercase tracking-[0.18em] text-[#EFF6FF]">
                  BUILD PARTNERSHIPS
                </span>
              </div>

              <div className="space-y-2">
                <h2 className="font-heading text-3xl sm:text-4xl lg:text-[42px] font-bold leading-tight tracking-tight text-[#FFFFFF]">
                  Partner With Us
                </h2>
                <p className="font-heading text-lg sm:text-xl font-semibold text-[#EFF6FF]">
                  Stronger Partnerships. Greater Impact.
                </p>
              </div>

              <p className="font-sans text-sm sm:text-base leading-relaxed text-[#EFF6FF]/90">
                Collaborate with RootSpring Foundation to create sustainable
                solutions and expand opportunities for communities in need. We
                believe meaningful partnerships between organizations,
                institutions and individuals can drive lasting social change.
              </p>

              <p className="font-sans text-sm sm:text-[15px] leading-relaxed text-[#EFF6FF]/80">
                Let&apos;s combine our resources, knowledge and expertise to
                build a stronger and more empowered future.
              </p>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={onPartnerClick}
                  data-testid="button-split-partner"
                  className="group/btn inline-flex items-center gap-2.5 rounded-full bg-[#1769AA] hover:bg-[#3B82C4] text-[#FFFFFF] border border-[#3B82C4]/60 px-7 py-3.5 text-sm sm:text-base font-heading font-semibold shadow-lg hover:shadow-xl transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFFFFF]"
                >
                  <span>Become a Partner</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-300 group-hover/btn:translate-x-1"
                    aria-hidden="true"
                  />
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
