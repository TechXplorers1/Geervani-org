import { useEffect } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  MapPin,
  X,
} from "lucide-react";
import { format } from "date-fns";
import type { EventImageItem } from "@/lib/eventsMedia";

type ImageLightboxModalProps = {
  items: EventImageItem[];
  currentIndex: number | null;
  showDate?: boolean;
  onClose: () => void;
  onNavigate: (nextIndex: number) => void;
};

export default function ImageLightboxModal({
  items,
  currentIndex,
  showDate = true,
  onClose,
  onNavigate,
}: ImageLightboxModalProps) {
  const prefersReducedMotion = useReducedMotion();
  const isOpen =
    currentIndex !== null &&
    currentIndex >= 0 &&
    currentIndex < items.length;
  const activeItem = isOpen ? items[currentIndex!] : null;

  useEffect(() => {
    if (!isOpen || currentIndex === null) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft" && items.length > 1) {
        onNavigate(currentIndex === 0 ? items.length - 1 : currentIndex - 1);
      }
      if (e.key === "ArrowRight" && items.length > 1) {
        onNavigate(currentIndex === items.length - 1 ? 0 : currentIndex + 1);
      }
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, currentIndex, items.length, onClose, onNavigate]);

  const showPrev = () => {
    if (currentIndex === null || items.length <= 1) return;
    onNavigate(currentIndex === 0 ? items.length - 1 : currentIndex - 1);
  };

  const showNext = () => {
    if (currentIndex === null || items.length <= 1) return;
    onNavigate(currentIndex === items.length - 1 ? 0 : currentIndex + 1);
  };

  return (
    <AnimatePresence>
      {isOpen && activeItem && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="lightbox-image-title"
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={prefersReducedMotion ? undefined : { opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#081D42]/92 backdrop-blur-md p-3 sm:p-6"
        >
          {/* Close button */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close image lightbox"
            data-testid="button-close-lightbox"
            className="absolute top-4 right-4 z-30 flex h-10 w-10 items-center justify-center rounded-full bg-[#FFFFFF]/15 hover:bg-[#1769AA] text-[#FFFFFF] border border-[#FFFFFF]/25 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82C4]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>

          {/* Navigation arrows */}
          {items.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  showPrev();
                }}
                aria-label="Previous image"
                data-testid="button-lightbox-prev"
                className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-30 flex h-11 w-11 items-center justify-center rounded-full bg-[#081D42]/80 hover:bg-[#1769AA] text-[#FFFFFF] border border-[#FFFFFF]/25 shadow-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82C4]"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  showNext();
                }}
                aria-label="Next image"
                data-testid="button-lightbox-next"
                className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-30 flex h-11 w-11 items-center justify-center rounded-full bg-[#081D42]/80 hover:bg-[#1769AA] text-[#FFFFFF] border border-[#FFFFFF]/25 shadow-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82C4]"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </>
          )}

          {/* Lightbox Content */}
          <motion.div
            key={activeItem.id}
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-5xl flex flex-col items-center gap-4"
          >
            <div className="w-full max-h-[68vh] flex items-center justify-center rounded-2xl overflow-hidden bg-[#081D42] border border-[#3B82C4]/30 shadow-2xl">
              <img
                src={activeItem.imageUrl}
                alt={activeItem.title}
                className="max-h-[68vh] w-auto max-w-full object-contain"
              />
            </div>

            {/* Caption Bar */}
            <div className="w-full rounded-2xl bg-[#FFFFFF] px-5 py-4 shadow-xl border border-[#3B82C4]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  {activeItem.category && (
                    <span className="rounded-full bg-[#EFF6FF] border border-[#3B82C4]/25 px-2.5 py-0.5 font-heading font-semibold text-[#1769AA]">
                      {activeItem.category}
                    </span>
                  )}
                  {showDate && (
                    <span className="inline-flex items-center gap-1 text-[#52647D]">
                      <Calendar className="h-3.5 w-3.5 text-[#1769AA]" aria-hidden="true" />
                      {format(new Date(activeItem.date), "MMMM d, yyyy")}
                    </span>
                  )}
                  {activeItem.location && (
                    <span className="inline-flex items-center gap-1 text-[#52647D]">
                      <MapPin className="h-3.5 w-3.5 text-[#1769AA]" aria-hidden="true" />
                      {activeItem.location}
                    </span>
                  )}
                </div>
                <h3
                  id="lightbox-image-title"
                  className="font-heading text-base sm:text-lg font-bold text-[#081D42]"
                >
                  {activeItem.title}
                </h3>
                {activeItem.description && (
                  <p className="font-sans text-xs sm:text-sm text-[#52647D] line-clamp-2">
                    {activeItem.description}
                  </p>
                )}
              </div>

              <span className="shrink-0 self-start sm:self-center rounded-full bg-[#EFF6FF] border border-[#3B82C4]/25 px-3 py-1 font-heading text-xs font-semibold text-[#081D42]">
                Image {currentIndex! + 1} of {items.length}
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
