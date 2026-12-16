import { useEffect } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Calendar, ExternalLink, MapPin, VideoOff, X } from "lucide-react";
import { format } from "date-fns";
import { getYouTubeEmbedUrl } from "@/lib/youtube";
import type { EventVideoItem } from "@/lib/eventsMedia";

type YouTubeVideoModalProps = {
  video: EventVideoItem | null;
  showDate?: boolean;
  onClose: () => void;
};

export default function YouTubeVideoModal({
  video,
  showDate = true,
  onClose,
}: YouTubeVideoModalProps) {
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!video) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [video, onClose]);

  const embedUrl = video ? getYouTubeEmbedUrl(video.youtubeUrl, true) : null;

  return (
    <AnimatePresence>
      {video && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="video-modal-title"
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={prefersReducedMotion ? undefined : { opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#081D42]/85 backdrop-blur-sm p-4 sm:p-6"
        >
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.24, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl rounded-2xl bg-[#FFFFFF] border border-[#3B82C4]/30 shadow-2xl overflow-hidden"
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close video player"
              data-testid="button-close-video-modal"
              className="absolute top-3 right-3 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-[#081D42]/85 hover:bg-[#1769AA] text-[#FFFFFF] border border-[#FFFFFF]/25 shadow-md transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82C4]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            {/* 16:9 Responsive YouTube Embed */}
            <div className="relative w-full aspect-video bg-[#081D42]">
              {embedUrl ? (
                <iframe
                  key={video.id}
                  src={embedUrl}
                  title={video.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  className="h-full w-full border-0"
                />
              ) : (
                <div className="h-full w-full flex flex-col items-center justify-center gap-3 p-6 text-center text-[#EFF6FF]">
                  <VideoOff className="h-10 w-10 text-[#3B82C4]" aria-hidden="true" />
                  <p className="font-heading text-lg font-semibold text-[#FFFFFF]">
                    Video playback unavailable
                  </p>
                  <p className="font-sans text-sm text-[#EFF6FF]/80 max-w-md">
                    This video may be private or restricted from embedding.
                  </p>
                  {video.youtubeUrl && (
                    <a
                      href={video.youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#1769AA] hover:bg-[#3B82C4] text-[#FFFFFF] px-4 py-2 font-heading text-xs font-semibold transition-colors"
                    >
                      <span>Open Original Link</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              )}
            </div>

            {/* Video Metadata Footer */}
            <div className="p-5 sm:p-6 bg-[#FFFFFF] space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                {video.category && (
                  <span className="rounded-full bg-[#EFF6FF] border border-[#3B82C4]/25 px-3 py-0.5 font-heading font-semibold text-[#1769AA]">
                    {video.category}
                  </span>
                )}
                {showDate && (
                  <span className="inline-flex items-center gap-1.5 text-[#52647D] font-sans">
                    <Calendar className="h-3.5 w-3.5 text-[#1769AA]" aria-hidden="true" />
                    {format(new Date(video.date), "MMMM d, yyyy")}
                  </span>
                )}
                {video.location && (
                  <span className="inline-flex items-center gap-1.5 text-[#52647D] font-sans">
                    <MapPin className="h-3.5 w-3.5 text-[#1769AA]" aria-hidden="true" />
                    {video.location}
                  </span>
                )}
              </div>

              <h3
                id="video-modal-title"
                className="font-heading text-xl font-bold text-[#081D42]"
              >
                {video.title}
              </h3>

              {video.description && (
                <p className="font-sans text-sm leading-relaxed text-[#52647D]">
                  {video.description}
                </p>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
