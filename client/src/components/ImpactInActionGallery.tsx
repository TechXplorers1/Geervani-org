import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";

export type ImpactGalleryItem = {
  image: string;
  title: string;
  category?: string;
};

type ImpactInActionGalleryProps = {
  items: ImpactGalleryItem[];
  onOpenLightbox: (index: number) => void;
};

export default function ImpactInActionGallery({
  items,
  onOpenLightbox,
}: ImpactInActionGalleryProps) {
  const prefersReducedMotion = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const [stageWidth, setStageWidth] = useState(1024);
  const [activeIndex, setActiveIndex] = useState(() =>
    items.length >= 5 ? 2 : Math.floor(items.length / 2)
  );

  useEffect(() => {
    setActiveIndex((prev) => {
      if (items.length === 0) return 0;
      if (prev >= items.length) return items.length >= 5 ? 2 : Math.floor(items.length / 2);
      return prev;
    });
  }, [items.length]);

  useEffect(() => {
    const node = stageRef.current;
    if (!node || typeof ResizeObserver === "undefined") return;

    const updateWidth = () => {
      setStageWidth(node.clientWidth || 1024);
    };
    updateWidth();

    const observer = new ResizeObserver(updateWidth);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  if (items.length === 0) return null;

  const isMobile = stageWidth < 640;
  const isTablet = stageWidth >= 640 && stageWidth < 960;
  const cardWidth = isMobile ? 168 : isTablet ? 225 : 278;
  const cardHeight = Math.round(cardWidth * 1.36);

  const getCircularOffset = (index: number) => {
    const total = items.length;
    const raw = (index - activeIndex + total) % total;
    return raw > total / 2 ? raw - total : raw;
  };

  const stepPrev = () => {
    setActiveIndex((prev) => (prev === 0 ? items.length - 1 : prev - 1));
  };

  const stepNext = () => {
    setActiveIndex((prev) => (prev === items.length - 1 ? 0 : prev + 1));
  };

  return (
    <div className="w-full">
      <div
        ref={stageRef}
        className="relative mx-auto w-full max-w-6xl overflow-hidden select-none"
        style={{
          height: `${cardHeight + 36}px`,
          perspective: "1200px",
        }}
      >
        {items.map((item, index) => {
          const offset = getCircularOffset(index);
          const absOffset = Math.abs(offset);
          const isVisible = absOffset <= 2;

          const x =
            offset === 0
              ? 0
              : absOffset === 1
                ? offset * cardWidth * (isMobile ? 0.56 : 0.72)
                : offset * cardWidth * (isMobile ? 0.5 : 0.67);

          const scale = offset === 0 ? 1 : absOffset === 1 ? 0.86 : 0.73;
          const rotateY =
            offset === 0 ? 0 : absOffset === 1 ? -offset * 15 : -offset * 12;
          const zIndex = offset === 0 ? 30 : absOffset === 1 ? 20 : 10;
          const opacity = !isVisible
            ? 0
            : offset === 0
              ? 1
              : absOffset === 1
                ? 0.96
                : 0.88;

          return (
            <motion.button
              key={`${item.image}-${index}`}
              type="button"
              aria-label={
                offset === 0
                  ? `Expand ${item.title}`
                  : `Focus ${item.title}`
              }
              data-testid={`gallery-image-${index}`}
              onClick={() => {
                if (!isVisible) return;
                if (offset === 0) {
                  onOpenLightbox(index);
                } else {
                  setActiveIndex(index);
                }
              }}
              initial={false}
              animate={{
                x,
                scale,
                rotateY,
                opacity,
              }}
              transition={
                prefersReducedMotion
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 260, damping: 28 }
              }
              style={{
                width: `${cardWidth}px`,
                height: `${cardHeight}px`,
                zIndex,
                left: "50%",
                top: "50%",
                marginLeft: `-${cardWidth / 2}px`,
                marginTop: `-${cardHeight / 2}px`,
                transformStyle: "preserve-3d",
              }}
              className={`group absolute rounded-[22px] sm:rounded-[26px] overflow-hidden text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1769AA] ${
                isVisible ? "cursor-pointer" : "pointer-events-none"
              } ${
                offset === 0
                  ? "shadow-[0_24px_54px_rgba(8,29,66,0.32)] ring-1 ring-white/40"
                  : "shadow-[0_14px_34px_rgba(8,29,66,0.2)]"
              }`}
            >
              <img
                src={item.image}
                alt={item.title}
                className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"
              />
              <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-5">
                <div className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#3B82C4] ring-2 ring-white/80"
                  />
                  <p className="font-heading text-xs sm:text-base font-bold text-white leading-tight line-clamp-1 drop-shadow">
                    {item.title}
                  </p>
                </div>
                <p className="mt-0.5 font-sans text-[11px] sm:text-xs text-white/80">
                  {offset === 0 ? "Click to expand" : "Click to view"}
                </p>
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Subtle navigation controls */}
      {items.length > 1 && (
        <div className="mt-4 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={stepPrev}
            aria-label="Previous impact image"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#3B82C4]/30 bg-white text-[#081D42] shadow-sm transition-colors hover:bg-[#1769AA] hover:text-white hover:border-[#1769AA]"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>

          <div className="flex items-center gap-1.5">
            {items.map((item, idx) => (
              <button
                key={`dot-${item.image}-${idx}`}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`Show ${item.title}`}
                className={`h-2 rounded-full transition-all duration-200 ${
                  idx === activeIndex
                    ? "w-6 bg-[#081D42]"
                    : "w-2 bg-[#3B82C4]/35 hover:bg-[#1769AA]/60"
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={stepNext}
            aria-label="Next impact image"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#3B82C4]/30 bg-white text-[#081D42] shadow-sm transition-colors hover:bg-[#1769AA] hover:text-white hover:border-[#1769AA]"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
