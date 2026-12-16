import { useState } from "react";
import { Link } from "wouter";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ArrowRight, BookOpen, Quote } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import type { Program, Story } from "@shared/schema";

type AboutProgramsAndStoriesProps = {
  programs: Program[];
  stories: Story[];
};

const FOCUS_INITIATIVES = [
  {
    title: "Gender Equality",
    matchKeyword: "women",
    image: "/images/Gender_equality_workshop_hero_9359228b.png",
    description:
      "Advancing equal rights, leadership representation, and safe spaces for women and girls across grassroots communities.",
    spanClass: "lg:col-span-7",
    aspectClass: "aspect-[16/10]",
  },
  {
    title: "Youth Development",
    matchKeyword: "youth",
    image: "/images/Youth_development_program_ecd0f2bd.png",
    description:
      "Equipping students and young leaders with education, mentorship, and future-ready vocational skills.",
    spanClass: "lg:col-span-5",
    aspectClass: "aspect-[4/3] lg:aspect-[16/14]",
  },
  {
    title: "Community Health",
    matchKeyword: "health",
    image: "/images/Community_health_program_b7634ba0.png",
    description:
      "Expanding preventive healthcare awareness, maternal wellness, and essential health services in rural villages.",
    spanClass: "lg:col-span-5",
    aspectClass: "aspect-[4/3] lg:aspect-[16/14]",
  },
  {
    title: "Economic Empowerment",
    matchKeyword: "economic",
    image: "/images/Women_economic_empowerment_program_d8422519.png",
    description:
      "Strengthening sustainable livelihoods through entrepreneurship training, microfinance access, and cooperative networks.",
    spanClass: "lg:col-span-7",
    aspectClass: "aspect-[16/10]",
  },
];

export default function AboutProgramsAndStories({
  programs,
  stories,
}: AboutProgramsAndStoriesProps) {
  const prefersReducedMotion = useReducedMotion();
  const [activeStoryIndex, setActiveStoryIndex] = useState(0);
  const [openStoryModal, setOpenStoryModal] = useState<Story | null>(null);

  const featuredStory = stories[activeStoryIndex] ?? stories[0] ?? null;

  const resolveProgramHref = (keyword: string) => {
    const match = programs.find(
      (p) =>
        p.title.toLowerCase().includes(keyword) ||
        p.category.toLowerCase().includes(keyword)
    );
    return match ? `/programs/${match.id}` : "/programs";
  };

  return (
    <>
      {/* SECTION 07 – OUR PROGRAMS & FOCUS AREAS */}
      <section className="py-20 md:py-28 bg-[#FFFFFF]">
        <div className="container mx-auto px-4 md:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.5 }}
              className="max-w-2xl"
            >
              <p className="font-heading text-xs font-bold uppercase tracking-[0.2em] text-[#1769AA] mb-3">
                Core Initiatives
              </p>
              <h2 className="font-heading text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#081D42]">
                Where Our Work Creates Change.
              </h2>
            </motion.div>

            <Link href="/programs">
              <a className="group inline-flex items-center gap-2 font-heading text-sm font-semibold text-[#1769AA] hover:text-[#081D42] transition-colors">
                <span>View All Programs</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </a>
            </Link>
          </div>

          {/* Asymmetrical Image Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
            {FOCUS_INITIATIVES.map((item, index) => {
              const href = resolveProgramHref(item.matchKeyword);
              return (
                <motion.article
                  key={item.title}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.5, delay: index * 0.08 }}
                  className={`${item.spanClass} group relative rounded-3xl overflow-hidden bg-[#081D42] shadow-[0_14px_40px_rgba(8,29,66,0.10)] border border-[#DCE7F5]`}
                >
                  <div className={`relative w-full ${item.aspectClass}`}>
                    <img
                      src={item.image}
                      alt={item.title}
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#081D42]/95 via-[#081D42]/50 to-transparent"
                    />

                    <div className="relative z-10 h-full flex flex-col justify-end p-6 sm:p-8">
                      <span className="inline-block w-fit rounded-full bg-[#1769AA]/75 border border-[#3B82C4]/60 px-3 py-1 font-heading text-[11px] font-semibold uppercase tracking-wider text-[#FFFFFF] mb-3 backdrop-blur-sm">
                        Focus Area
                      </span>
                      <h3 className="font-heading text-2xl sm:text-3xl font-bold text-[#FFFFFF] mb-2">
                        {item.title}
                      </h3>
                      <p className="font-sans text-sm sm:text-base text-[#EFF6FF]/90 max-w-xl mb-5 leading-relaxed">
                        {item.description}
                      </p>
                      <div>
                        <Link href={href}>
                          <a className="group/link inline-flex items-center gap-2 rounded-full bg-[#FFFFFF] hover:bg-[#EFF6FF] text-[#081D42] px-5 py-2.5 font-heading text-xs sm:text-sm font-semibold shadow-md transition-all">
                            <span>Explore Program</span>
                            <ArrowRight
                              className="h-4 w-4 transition-transform group-hover/link:translate-x-1"
                              aria-hidden="true"
                            />
                          </a>
                        </Link>
                      </div>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 08 – STORIES OF CHANGE */}
      <section className="py-20 md:py-28 bg-[#EFF6FF]/75">
        <div className="container mx-auto px-4 md:px-6">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5 }}
            className="max-w-2xl mb-12 md:mb-16"
          >
            <p className="font-heading text-xs font-bold uppercase tracking-[0.2em] text-[#1769AA] mb-3">
              Community Voices
            </p>
            <h2 className="font-heading text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#081D42]">
              Real People. Real Stories. Real Impact.
            </h2>
          </motion.div>

          {featuredStory ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              {/* Magazine-style Featured Story */}
              <div className="lg:col-span-7">
                <AnimatePresence mode="wait">
                  <motion.article
                    key={featuredStory.id}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, y: -12 }}
                    transition={{ duration: 0.3 }}
                    className="h-full rounded-3xl bg-[#FFFFFF] border border-[#DCE7F5] shadow-[0_20px_50px_rgba(8,29,66,0.08)] overflow-hidden grid grid-cols-1 sm:grid-cols-12"
                  >
                    <div className="sm:col-span-5 relative min-h-[260px] bg-[#EFF6FF]">
                      {featuredStory.image ? (
                        <img
                          src={featuredStory.image}
                          alt={featuredStory.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center text-[#1769AA] font-heading font-bold text-3xl">
                          {featuredStory.name.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                    </div>

                    <div className="sm:col-span-7 p-7 sm:p-8 flex flex-col justify-between">
                      <div>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] border border-[#DCE7F5] px-3 py-1 font-heading text-xs font-semibold text-[#1769AA] mb-4">
                          <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                          {featuredStory.role}
                        </span>
                        <h3 className="font-heading text-2xl font-bold text-[#081D42] mb-3">
                          {featuredStory.name}
                        </h3>
                        <Quote
                          className="h-6 w-6 text-[#3B82C4] mb-2"
                          aria-hidden="true"
                        />
                        <p className="font-sans text-base leading-relaxed text-[#52647D]">
                          “{featuredStory.quote}”
                        </p>
                      </div>

                      <div className="pt-6">
                        <button
                          type="button"
                          onClick={() => setOpenStoryModal(featuredStory)}
                          className="group inline-flex items-center gap-2 rounded-full bg-[#081D42] hover:bg-[#1769AA] text-[#FFFFFF] px-6 py-3 font-heading text-sm font-semibold shadow-sm transition-all"
                        >
                          <span>Read Full Story</span>
                          <ArrowRight
                            className="h-4 w-4 transition-transform group-hover:translate-x-1"
                            aria-hidden="true"
                          />
                        </button>
                      </div>
                    </div>
                  </motion.article>
                </AnimatePresence>
              </div>

              {/* Story Switcher List */}
              <div className="lg:col-span-5 flex flex-col justify-between gap-4">
                {stories.map((story, idx) => {
                  const isActive = idx === activeStoryIndex;
                  return (
                    <button
                      key={story.id}
                      type="button"
                      onClick={() => setActiveStoryIndex(idx)}
                      className={`text-left rounded-2xl p-5 border transition-all duration-200 flex items-center gap-4 ${
                        isActive
                          ? "bg-[#081D42] text-[#FFFFFF] border-[#081D42] shadow-md"
                          : "bg-[#FFFFFF] text-[#081D42] border-[#DCE7F5] hover:border-[#3B82C4] hover:bg-[#FFFFFF]"
                      }`}
                    >
                      <div className="h-14 w-14 shrink-0 rounded-xl overflow-hidden bg-[#EFF6FF] border border-[#DCE7F5]">
                        {story.image ? (
                          <img
                            src={story.image}
                            alt={story.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="h-full w-full flex items-center justify-center font-heading font-bold text-[#1769AA]">
                            {story.name.slice(0, 2).toUpperCase()}
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p
                          className={`font-heading text-xs font-semibold uppercase tracking-wider ${
                            isActive ? "text-[#3B82C4]" : "text-[#1769AA]"
                          }`}
                        >
                          {story.role}
                        </p>
                        <h4
                          className={`font-heading text-lg font-bold truncate ${
                            isActive ? "text-[#FFFFFF]" : "text-[#081D42]"
                          }`}
                        >
                          {story.name}
                        </h4>
                        <p
                          className={`font-sans text-xs line-clamp-1 mt-0.5 ${
                            isActive ? "text-[#EFF6FF]/80" : "text-[#52647D]"
                          }`}
                        >
                          {story.quote}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="rounded-2xl bg-[#FFFFFF] border border-[#DCE7F5] p-8 text-center text-[#52647D]">
              Verified community stories will appear here once published.
            </div>
          )}
        </div>
      </section>

      {/* Full Story Modal */}
      <Dialog
        open={Boolean(openStoryModal)}
        onOpenChange={(open) => !open && setOpenStoryModal(null)}
      >
        <DialogContent className="max-w-xl">
          {openStoryModal && (
            <>
              <DialogHeader>
                <p className="font-heading text-xs font-bold uppercase tracking-wider text-[#1769AA]">
                  {openStoryModal.role}
                </p>
                <DialogTitle className="font-heading text-2xl text-[#081D42]">
                  {openStoryModal.name}
                </DialogTitle>
                <DialogDescription className="sr-only">
                  Community story from {openStoryModal.name}
                </DialogDescription>
              </DialogHeader>
              {openStoryModal.image && (
                <div className="overflow-hidden rounded-xl border border-[#DCE7F5] aspect-video bg-[#EFF6FF]">
                  <img
                    src={openStoryModal.image}
                    alt={openStoryModal.name}
                    className="h-full w-full object-cover"
                  />
                </div>
              )}
              <blockquote className="rounded-xl bg-[#EFF6FF] border-l-4 border-[#1769AA] p-4 font-sans text-base leading-relaxed text-[#081D42]">
                “{openStoryModal.quote}”
              </blockquote>
              <div className="flex justify-end">
                <Button onClick={() => setOpenStoryModal(null)}>Close</Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
