import { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  Calendar,
  Image as ImageIcon,
  Maximize2,
  Play,
  Video as VideoIcon,
} from "lucide-react";
import { format } from "date-fns";
import type { EventImageItem, EventVideoItem } from "@/lib/eventsMedia";
import MediaPagination from "./MediaPagination";

const ITEMS_PER_PAGE = 8;

type GalleryTab = "images" | "videos";

type EventMediaSectionProps = {
  id: string;
  sectionTitle: string;
  sectionSubtitle: string;
  accentLabel: string;
  images: EventImageItem[];
  videos: EventVideoItem[];
  emptyTitle: string;
  emptyDescription: string;
  backgroundClassName?: string;
  showDates?: boolean;
  onOpenImage: (items: EventImageItem[], indexInAll: number) => void;
  onOpenVideo: (video: EventVideoItem) => void;
};

export default function EventMediaSection({
  id,
  sectionTitle,
  sectionSubtitle,
  accentLabel,
  images,
  videos,
  emptyTitle,
  emptyDescription,
  backgroundClassName = "bg-[#FFFFFF]",
  showDates = true,
  onOpenImage,
  onOpenVideo,
}: EventMediaSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const [activeTab, setActiveTab] = useState<GalleryTab>("images");
  const [imagePage, setImagePage] = useState(1);
  const [videoPage, setVideoPage] = useState(1);

  const hasAnyMedia = images.length > 0 || videos.length > 0;

  const totalImagePages = Math.max(1, Math.ceil(images.length / ITEMS_PER_PAGE));
  const safeImagePage = Math.min(imagePage, totalImagePages);
  const imageStartIndex = (safeImagePage - 1) * ITEMS_PER_PAGE;
  const pagedImages = images.slice(
    imageStartIndex,
    imageStartIndex + ITEMS_PER_PAGE
  );

  const totalVideoPages = Math.max(1, Math.ceil(videos.length / ITEMS_PER_PAGE));
  const safeVideoPage = Math.min(videoPage, totalVideoPages);
  const videoStartIndex = (safeVideoPage - 1) * ITEMS_PER_PAGE;
  const pagedVideos = videos.slice(
    videoStartIndex,
    videoStartIndex + ITEMS_PER_PAGE
  );

  return (
    <section id={id} className={`py-16 md:py-24 ${backgroundClassName}`}>
      <div className="container mx-auto px-4 md:px-6">
        {/* Section Header + Independent Tabs */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 md:mb-12">
          <div className="max-w-2xl space-y-2">
            <div className="flex items-center gap-3">
              <span className="h-7 w-1 rounded-full bg-[#1769AA]" />
              <p className="font-heading text-xs font-bold uppercase tracking-[0.18em] text-[#1769AA]">
                {accentLabel}
              </p>
            </div>
            <h2 className="font-heading text-3xl sm:text-4xl font-bold text-[#081D42]">
              {sectionTitle}
            </h2>
            <p className="font-sans text-base text-[#52647D]">
              {sectionSubtitle}
            </p>
          </div>

          {/* Independent Images / Videos Tabs */}
          <div
            role="tablist"
            aria-label={`${sectionTitle} media type`}
            className="inline-flex w-fit items-center gap-2 rounded-full bg-[#EFF6FF] border border-[#3B82C4]/25 p-1.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "images"}
              data-testid={`tab-${id}-images`}
              onClick={() => setActiveTab("images")}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-heading text-xs sm:text-sm font-semibold transition-all duration-200 ${
                activeTab === "images"
                  ? "bg-[#081D42] text-[#FFFFFF] shadow-sm"
                  : "bg-[#EFF6FF] text-[#081D42] hover:text-[#1769AA]"
              }`}
            >
              <ImageIcon className="h-4 w-4" aria-hidden="true" />
              <span>Images</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                  activeTab === "images"
                    ? "bg-[#1769AA] text-[#FFFFFF]"
                    : "bg-[#FFFFFF] text-[#081D42]"
                }`}
              >
                {images.length}
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "videos"}
              data-testid={`tab-${id}-videos`}
              onClick={() => setActiveTab("videos")}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-heading text-xs sm:text-sm font-semibold transition-all duration-200 ${
                activeTab === "videos"
                  ? "bg-[#081D42] text-[#FFFFFF] shadow-sm"
                  : "bg-[#EFF6FF] text-[#081D42] hover:text-[#1769AA]"
              }`}
            >
              <VideoIcon className="h-4 w-4" aria-hidden="true" />
              <span>Videos</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                  activeTab === "videos"
                    ? "bg-[#1769AA] text-[#FFFFFF]"
                    : "bg-[#FFFFFF] text-[#081D42]"
                }`}
              >
                {videos.length}
              </span>
            </button>
          </div>
        </div>

        {/* Content Area */}
        {!hasAnyMedia ? (
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
            className="rounded-3xl border border-dashed border-[#3B82C4]/35 bg-[#EFF6FF]/65 px-6 py-12 text-center max-w-2xl mx-auto"
          >
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFFFFF] border border-[#3B82C4]/25 text-[#1769AA] shadow-sm">
              <Calendar className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="font-heading text-xl font-bold text-[#081D42] mb-2">
              {emptyTitle}
            </h3>
            <p className="font-sans text-sm sm:text-base text-[#52647D]">
              {emptyDescription}
            </p>
          </motion.div>
        ) : (
          <AnimatePresence mode="wait">
            {activeTab === "images" ? (
              <motion.div
                key={`${id}-images-${safeImagePage}`}
                role="tabpanel"
                initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -10 }}
                transition={{ duration: 0.22 }}
              >
                {pagedImages.length > 0 ? (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                      {pagedImages.map((item, idx) => {
                        const globalIndex = imageStartIndex + idx;
                        return (
                          <motion.button
                            key={item.id}
                            type="button"
                            onClick={() => onOpenImage(images, globalIndex)}
                            initial={
                              prefersReducedMotion
                                ? false
                                : { opacity: 0, y: 18 }
                            }
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.15 }}
                            transition={{
                              duration: 0.38,
                              delay: idx * 0.04,
                            }}
                            data-testid={`card-event-image-${item.id}`}
                            className="group text-left rounded-2xl bg-[#FFFFFF] border border-[#3B82C4]/20 shadow-sm hover:shadow-[0_16px_36px_rgba(8,29,66,0.12)] overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1769AA]"
                          >
                            <div className="relative w-full aspect-[4/3] overflow-hidden bg-[#EFF6FF]">
                              <img
                                src={item.imageUrl}
                                alt={item.title}
                                loading="lazy"
                                className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                              />
                              <div
                                aria-hidden="true"
                                className="absolute inset-0 bg-gradient-to-t from-[#081D42]/65 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                              />
                              {item.category && (
                                <span className="absolute top-3 left-3 rounded-full bg-[#081D42]/85 text-[#FFFFFF] px-2.5 py-1 font-heading text-[10px] font-semibold tracking-wide backdrop-blur-sm">
                                  {item.category}
                                </span>
                              )}
                              <span
                                aria-hidden="true"
                                className="absolute bottom-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-[#FFFFFF]/90 text-[#081D42] opacity-0 group-hover:opacity-100 transition-all duration-300 shadow"
                              >
                                <Maximize2 className="h-3.5 w-3.5" />
                              </span>
                            </div>

                            <div className="p-4 flex-1 flex flex-col justify-between gap-2 w-full">
                              <div>
                                {showDates && (
                                  <p className="inline-flex items-center gap-1.5 font-sans text-xs font-medium text-[#1769AA] mb-1">
                                    <Calendar
                                      className="h-3.5 w-3.5"
                                      aria-hidden="true"
                                    />
                                    {format(new Date(item.date), "MMM d, yyyy")}
                                  </p>
                                )}
                                <h3 className="font-heading text-base font-bold text-[#081D42] line-clamp-2 group-hover:text-[#1769AA] transition-colors">
                                  {item.title}
                                </h3>
                              </div>
                              {item.description && (
                                <p className="font-sans text-xs text-[#52647D] line-clamp-2 leading-relaxed">
                                  {item.description}
                                </p>
                              )}
                            </div>
                          </motion.button>
                        );
                      })}
                    </div>

                    <MediaPagination
                      currentPage={safeImagePage}
                      totalPages={totalImagePages}
                      onPageChange={setImagePage}
                      ariaLabel={`${sectionTitle} images pagination`}
                    />
                  </>
                ) : (
                  <div className="rounded-2xl border border-dashed border-[#3B82C4]/30 bg-[#EFF6FF]/60 p-10 text-center">
                    <p className="font-heading text-base font-semibold text-[#081D42]">
                      No event photographs available yet.
                    </p>
                    <p className="mt-1 font-sans text-sm text-[#52647D]">
                      Photographs will appear here as soon as they are added.
                    </p>
                  </div>
                )}
              </motion.div>
            ) : (
              <motion.div
                key={`${id}-videos-${safeVideoPage}`}
                role="tabpanel"
                initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -10 }}
                transition={{ duration: 0.22 }}
              >
                {pagedVideos.length > 0 ? (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                      {pagedVideos.map((video, idx) => (
                        <motion.button
                          key={video.id}
                          type="button"
                          onClick={() => onOpenVideo(video)}
                          initial={
                            prefersReducedMotion
                              ? false
                              : { opacity: 0, y: 18 }
                          }
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true, amount: 0.15 }}
                          transition={{
                            duration: 0.38,
                            delay: idx * 0.04,
                          }}
                          data-testid={`card-event-video-${video.id}`}
                          className="group text-left rounded-2xl bg-[#FFFFFF] border border-[#3B82C4]/20 shadow-sm hover:shadow-[0_16px_36px_rgba(8,29,66,0.12)] overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1769AA]"
                        >
                          <div className="relative w-full aspect-[4/3] overflow-hidden bg-[#081D42]">
                            {video.thumbnailUrl && (
                              <img
                                src={video.thumbnailUrl}
                                alt={video.title}
                                loading="lazy"
                                className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                              />
                            )}
                            <div
                              aria-hidden="true"
                              className="absolute inset-0 bg-[#081D42]/35 group-hover:bg-[#081D42]/45 transition-colors"
                            />
                            {video.category && (
                              <span className="absolute top-3 left-3 rounded-full bg-[#081D42]/85 text-[#FFFFFF] px-2.5 py-1 font-heading text-[10px] font-semibold tracking-wide backdrop-blur-sm">
                                {video.category}
                              </span>
                            )}
                            {/* Centered Play Icon Overlay */}
                            <div className="absolute inset-0 flex items-center justify-center">
                              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#081D42]/90 group-hover:bg-[#1769AA] text-[#FFFFFF] border-2 border-[#FFFFFF]/80 shadow-xl transition-all duration-300 group-hover:scale-110">
                                <Play
                                  className="h-6 w-6 fill-current translate-x-0.5"
                                  aria-hidden="true"
                                />
                              </span>
                            </div>
                          </div>

                          <div className="p-4 flex-1 flex flex-col justify-between gap-2 w-full">
                            <div>
                              {showDates && (
                                <p className="inline-flex items-center gap-1.5 font-sans text-xs font-medium text-[#1769AA] mb-1">
                                  <Calendar
                                    className="h-3.5 w-3.5"
                                    aria-hidden="true"
                                  />
                                  {format(new Date(video.date), "MMM d, yyyy")}
                                </p>
                              )}
                              <h3 className="font-heading text-base font-bold text-[#081D42] line-clamp-2 group-hover:text-[#1769AA] transition-colors">
                                {video.title}
                              </h3>
                            </div>
                            {video.description && (
                              <p className="font-sans text-xs text-[#52647D] line-clamp-2 leading-relaxed">
                                {video.description}
                              </p>
                            )}
                          </div>
                        </motion.button>
                      ))}
                    </div>

                    <MediaPagination
                      currentPage={safeVideoPage}
                      totalPages={totalVideoPages}
                      onPageChange={setVideoPage}
                      ariaLabel={`${sectionTitle} videos pagination`}
                    />
                  </>
                ) : (
                  <div className="rounded-2xl border border-dashed border-[#3B82C4]/30 bg-[#EFF6FF]/60 p-10 text-center">
                    <p className="font-heading text-base font-semibold text-[#081D42]">
                      No event videos available yet.
                    </p>
                    <p className="mt-1 font-sans text-sm text-[#52647D]">
                      Video highlights will appear here once published.
                    </p>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>
    </section>
  );
}
