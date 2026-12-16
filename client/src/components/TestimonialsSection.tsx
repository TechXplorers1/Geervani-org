import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Quote } from "lucide-react";

type MosaicTile = {
  id: string;
  src: string;
  name: string;
  role: string;
  quote: string;
  heightClass: string;
};

type MosaicColumn = {
  offsetClass: string;
  tiles: MosaicTile[];
};

const DESKTOP_COLUMNS: MosaicColumn[] = [
  // Column 1 (far left - 2 tiles)
  {
    offsetClass: "pt-14 xl:pt-16",
    tiles: [
      {
        id: "ananya",
        src: "/images/team_indian_educator_female.png",
        name: "Ananya Sharma",
        role: "Lead Educator",
        quote:
          "Seeing girls who once hesitated to hold a pen now confidently teaching others how to read is why I show up every day.",
        heightClass: "h-[118px] xl:h-[132px]",
      },
      {
        id: "kamla",
        src: "/images/story_indian_woman_beneficiary_1765786639910.png",
        name: "Kamla Devi",
        role: "Literacy Graduate",
        quote:
          "Learning to read and manage my small shop's accounts gave me independence I never thought possible at my age.",
        heightClass: "h-[118px] xl:h-[132px]",
      },
    ],
  },
  // Column 2 (3 tiles)
  {
    offsetClass: "pt-4 xl:pt-5",
    tiles: [
      {
        id: "priya",
        src: "/images/about-collage-educator.jpg",
        name: "Priya Menon",
        role: "Youth Coordinator",
        quote:
          "Combining foundational education with hands-on community gardens helps students care for both their studies and neighborhood.",
        heightClass: "h-[112px] xl:h-[126px]",
      },
      {
        id: "lakshmi",
        src: "/images/testimonial_artisan_female.jpg",
        name: "Lakshmi Narayanan",
        role: "Artisan Cooperative Lead",
        quote:
          "Skills training and fair market access helped twelve women on our street turn weaving into steady household income.",
        heightClass: "h-[112px] xl:h-[126px]",
      },
      {
        id: "sunita",
        src: "/images/story_indian_health_worker_1765786679800.png",
        name: "Sunita Yadav",
        role: "Community Health Worker",
        quote:
          "Our neighborhood wellness visits have helped hundreds of families catch preventable illnesses early and trust local care.",
        heightClass: "h-[112px] xl:h-[126px]",
      },
    ],
  },
  // Column 3 (1 tall tile)
  {
    offsetClass: "pt-8 xl:pt-10",
    tiles: [
      {
        id: "amara",
        src: "/images/Young_female_educator_portrait_b9ab4a70.png",
        name: "Amara Okafor",
        role: "Leadership Mentor",
        quote:
          "When young women are given tools, mentorship, and safe spaces, they don't just participate in change—they lead it.",
        heightClass: "h-[215px] xl:h-[245px]",
      },
    ],
  },
  // Column 4 (center-left highest peak)
  {
    offsetClass: "pt-0",
    tiles: [
      {
        id: "meera",
        src: "/images/testimonial_doctor_female.jpg",
        name: "Dr. Meera Nair",
        role: "Community Physician",
        quote:
          "Partnering with RootSpring's clinics lets us bring preventive screenings directly to families who otherwise travel hours for care.",
        heightClass: "h-[210px] xl:h-[235px]",
      },
    ],
  },
  // Column 5 (center-right highest peak)
  {
    offsetClass: "pt-0",
    tiles: [
      {
        id: "rohan",
        src: "/images/testimonial_volunteer_male.jpg",
        name: "Rohan Verma",
        role: "Student Volunteer",
        quote:
          "Every weekend spent mentoring students with RootSpring reminds me how one hour of guidance can reshape a young person's future.",
        heightClass: "h-[210px] xl:h-[235px]",
      },
    ],
  },
  // Column 6 (1 tall tile)
  {
    offsetClass: "pt-8 xl:pt-10",
    tiles: [
      {
        id: "kavita",
        src: "/images/team_indian_leader_female.png",
        name: "Kavita Deshmukh",
        role: "CSR Impact Partner",
        quote:
          "RootSpring sets the benchmark for grassroots accountability. We see the impact of every initiative directly in the communities served.",
        heightClass: "h-[215px] xl:h-[245px]",
      },
    ],
  },
  // Column 7 (3 tiles)
  {
    offsetClass: "pt-4 xl:pt-5",
    tiles: [
      {
        id: "daniel",
        src: "/images/Male_team_member_portrait_e1b695c3.png",
        name: "Daniel Mensah",
        role: "Advisory Partner",
        quote:
          "RootSpring listens to communities first. Their transparent, grassroots approach turns every contribution into lasting dignity.",
        heightClass: "h-[112px] xl:h-[126px]",
      },
      {
        id: "grace",
        src: "/images/Female_team_leader_portrait_ed33c58a.png",
        name: "Grace Boateng",
        role: "Program Advisor",
        quote:
          "True transformation happens from within. RootSpring equips local leaders with the confidence to sustain progress long-term.",
        heightClass: "h-[112px] xl:h-[126px]",
      },
      {
        id: "vikram",
        src: "/images/story_indian_youth_leader_1765786661001.png",
        name: "Vikram Singh",
        role: "Youth Fellow",
        quote:
          "From attending my first workshop to coordinating village drives, RootSpring believed in my potential from day one.",
        heightClass: "h-[112px] xl:h-[126px]",
      },
    ],
  },
  // Column 8 (far right - 2 tiles)
  {
    offsetClass: "pt-14 xl:pt-16",
    tiles: [
      {
        id: "ramesh",
        src: "/images/testimonial_principal_male.jpg",
        name: "Ramesh Kulkarni",
        role: "School Principal",
        quote:
          "Our school attendance climbed remarkably once RootSpring introduced interactive learning kits and consistent nutrition support.",
        heightClass: "h-[118px] xl:h-[132px]",
      },
      {
        id: "arjun",
        src: "/images/team_indian_member_male.png",
        name: "Arjun Patel",
        role: "Community Supporter",
        quote:
          "Supporting RootSpring means investing in real people—educators, mothers, and youth who are transforming their own neighborhoods.",
        heightClass: "h-[118px] xl:h-[132px]",
      },
    ],
  },
];

const MOBILE_TILES: MosaicTile[] = [
  DESKTOP_COLUMNS[0].tiles[0],
  DESKTOP_COLUMNS[3].tiles[0],
  DESKTOP_COLUMNS[4].tiles[0],
  DESKTOP_COLUMNS[7].tiles[0],
  DESKTOP_COLUMNS[1].tiles[1],
  DESKTOP_COLUMNS[2].tiles[0],
  DESKTOP_COLUMNS[5].tiles[0],
  DESKTOP_COLUMNS[6].tiles[2],
];

function getHorizontalAnchor(colIdx: number, totalCols: number): string {
  if (colIdx <= 1) return "left-0";
  if (colIdx >= totalCols - 2) return "right-0";
  return "left-1/2 -translate-x-1/2";
}

function getVerticalAnchor(tileIdx: number, totalTiles: number): string {
  if (totalTiles === 1 || tileIdx === 0) return "top-0";
  if (tileIdx === totalTiles - 1) return "bottom-0";
  return "top-1/2 -translate-y-1/2";
}

function ExpandedTestimonialCard({
  tile,
  horizontalClass,
  verticalClass,
  prefersReducedMotion,
}: {
  tile: MosaicTile;
  horizontalClass: string;
  verticalClass: string;
  prefersReducedMotion: boolean | null;
}) {
  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.94 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className={`pointer-events-none absolute ${horizontalClass} ${verticalClass} z-50 w-[260px] sm:w-[290px] min-h-[215px] rounded-2xl overflow-hidden border border-[#3B82C4]/40 bg-[#081D42] shadow-[0_24px_60px_rgba(8,29,66,0.34)]`}
    >
      {/* Subtle portrait backdrop */}
      <img
        src={tile.src}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-cover object-top opacity-30 scale-105"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#081D42] via-[#081D42]/90 to-[#081D42]/75"
      />

      <div className="relative z-10 flex h-full min-h-[215px] flex-col p-4">
        <div className="flex items-center justify-between gap-2 mb-3">
          <img
            src={tile.src}
            alt={tile.name}
            className="h-10 w-10 rounded-full object-cover object-top border border-[#3B82C4]/60 shadow-sm"
          />
          <Quote
            className="h-4 w-4 text-[#3B82C4] shrink-0"
            aria-hidden="true"
          />
        </div>

        <p className="font-sans text-xs sm:text-[13px] leading-relaxed text-[#EFF6FF]">
          &ldquo;{tile.quote}&rdquo;
        </p>

        {/* Person name at bottom corner */}
        <div className="mt-auto pt-3 text-right self-end">
          <p className="font-heading text-xs sm:text-sm font-bold text-[#FFFFFF] leading-tight">
            {tile.name}
          </p>
          <p className="font-sans text-[11px] text-[#EFF6FF]/75">
            {tile.role}
          </p>
        </div>
      </div>
    </motion.div>
  );
}

export default function TestimonialsSection() {
  const prefersReducedMotion = useReducedMotion();
  const [activeTileId, setActiveTileId] = useState<string | null>(null);

  return (
    <section
      id="testimonials"
      aria-labelledby="testimonials-heading"
      className="w-full bg-[#FFFFFF] py-16 md:py-24 overflow-x-clip"
    >
      <div className="max-w-[1440px] mx-auto px-3 sm:px-6">
        {/* Desktop 8-Column Staggered Portrait Mosaic */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="hidden lg:grid grid-cols-8 gap-3 xl:gap-4 items-start -mx-4 xl:-mx-6"
        >
          {DESKTOP_COLUMNS.map((column, colIdx) => (
            <div
              key={colIdx}
              className={`flex flex-col gap-3 xl:gap-4 ${column.offsetClass}`}
            >
              {column.tiles.map((tile, tileIdx) => {
                const isActive = activeTileId === tile.id;
                return (
                  <div
                    key={tile.id}
                    tabIndex={0}
                    role="button"
                    aria-label={`${tile.name} — ${tile.role}. Hover or focus to read testimonial.`}
                    aria-expanded={isActive}
                    onMouseEnter={() => setActiveTileId(tile.id)}
                    onMouseLeave={() =>
                      setActiveTileId((curr) =>
                        curr === tile.id ? null : curr
                      )
                    }
                    onFocus={() => setActiveTileId(tile.id)}
                    onBlur={() =>
                      setActiveTileId((curr) =>
                        curr === tile.id ? null : curr
                      )
                    }
                    className={`relative w-full ${tile.heightClass} ${
                      isActive ? "z-40" : "z-10"
                    } focus:outline-none`}
                  >
                    <div
                      className={`h-full w-full overflow-hidden rounded-2xl bg-[#EFF6FF] shadow-sm transition-transform duration-300 cursor-pointer ${
                        isActive ? "scale-[1.03] ring-2 ring-[#1769AA]/40" : ""
                      }`}
                    >
                      <img
                        src={tile.src}
                        alt={`${tile.name}, ${tile.role}`}
                        loading="lazy"
                        className="h-full w-full object-cover object-top"
                      />
                    </div>

                    <AnimatePresence>
                      {isActive && (
                        <ExpandedTestimonialCard
                          tile={tile}
                          horizontalClass={getHorizontalAnchor(
                            colIdx,
                            DESKTOP_COLUMNS.length
                          )}
                          verticalClass={getVerticalAnchor(
                            tileIdx,
                            column.tiles.length
                          )}
                          prefersReducedMotion={prefersReducedMotion}
                        />
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          ))}
        </motion.div>

        {/* Mobile & Tablet Compact Portrait Mosaic (tap or hover to expand) */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="grid grid-cols-4 gap-2.5 sm:gap-3 lg:hidden mb-8"
        >
          {MOBILE_TILES.map((tile, idx) => {
            const colIdx = idx % 4;
            const rowIdx = Math.floor(idx / 4);
            const isStaggeredTop = idx === 1 || idx === 2;
            const isActive = activeTileId === `mobile-${tile.id}`;
            const horizontalClass =
              colIdx === 0
                ? "left-0"
                : colIdx === 3
                ? "right-0"
                : "left-1/2 -translate-x-1/2";
            const verticalClass = rowIdx === 0 ? "top-0" : "bottom-0";

            return (
              <div
                key={tile.id}
                tabIndex={0}
                role="button"
                aria-label={`${tile.name} — ${tile.role}. Tap or hover to read testimonial.`}
                aria-expanded={isActive}
                onMouseEnter={() => setActiveTileId(`mobile-${tile.id}`)}
                onMouseLeave={() =>
                  setActiveTileId((curr) =>
                    curr === `mobile-${tile.id}` ? null : curr
                  )
                }
                onClick={() =>
                  setActiveTileId((curr) =>
                    curr === `mobile-${tile.id}` ? null : `mobile-${tile.id}`
                  )
                }
                className={`relative ${
                  isStaggeredTop ? "h-36 mt-0" : idx < 4 ? "h-28 mt-6" : "h-28"
                } ${isActive ? "z-40" : "z-10"} focus:outline-none`}
              >
                <div className="h-full w-full overflow-hidden rounded-xl bg-[#EFF6FF] shadow-sm cursor-pointer">
                  <img
                    src={tile.src}
                    alt={`${tile.name}, ${tile.role}`}
                    loading="lazy"
                    className="h-full w-full object-cover object-top"
                  />
                </div>

                <AnimatePresence>
                  {isActive && (
                    <ExpandedTestimonialCard
                      tile={tile}
                      horizontalClass={horizontalClass}
                      verticalClass={verticalClass}
                      prefersReducedMotion={prefersReducedMotion}
                    />
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </motion.div>

        {/* Centered Pill + Two-Tone Heading */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 lg:-mt-[148px] xl:-mt-[168px] max-w-[540px] xl:max-w-[660px] mx-auto text-center px-3"
        >
          <span className="inline-flex items-center justify-center rounded-full border border-[#3B82C4]/30 bg-[#FFFFFF] px-4 py-1.5 font-sans text-xs font-medium text-[#52647D] shadow-sm mb-4">
            Testimonials
          </span>

          <h2
            id="testimonials-heading"
            className="font-heading text-2xl sm:text-3xl lg:text-[24px] xl:text-[29px] font-bold leading-[1.2] tracking-tight text-[#081D42]"
          >
            Trusted by communities and leaders
            <span className="block text-[#52647D]/65 font-semibold mt-0.5">
              from grassroots to global partners
            </span>
          </h2>
        </motion.div>
      </div>
    </section>
  );
}
