import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion, useReducedMotion } from "framer-motion";
import { CalendarDays, Loader2 } from "lucide-react";
import { getEvents } from "@/lib/rtdb";
import {
  buildEventMediaDatasets,
  type EventImageItem,
  type EventVideoItem,
  type RawEventRecord,
} from "@/lib/eventsMedia";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import EventMediaSection from "@/components/events/EventMediaSection";
import ImageLightboxModal from "@/components/events/ImageLightboxModal";
import YouTubeVideoModal from "@/components/events/YouTubeVideoModal";

export default function EventsPage() {
  const prefersReducedMotion = useReducedMotion();
  const { data: events = [], isLoading } = useQuery<RawEventRecord[]>({
    queryKey: ["events"],
    queryFn: getEvents,
  });

  const [lightboxState, setLightboxState] = useState<{
    items: EventImageItem[];
    index: number | null;
    showDate: boolean;
  }>({ items: [], index: null, showDate: true });

  const [videoModalState, setVideoModalState] = useState<{
    video: EventVideoItem | null;
    showDate: boolean;
  }>({ video: null, showDate: true });

  const { upcomingImages, upcomingVideos, pastImages, pastVideos } = useMemo(
    () => buildEventMediaDatasets(events),
    [events]
  );

  const handleOpenImage = (
    items: EventImageItem[],
    indexInAll: number,
    showDate = true
  ) => {
    setLightboxState({ items, index: indexInAll, showDate });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#FFFFFF] flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center pt-[52px] md:pt-[60px]">
          <Loader2 className="h-8 w-8 animate-spin text-[#1769AA]" />
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFFFFF] flex flex-col font-sans overflow-x-hidden">
      <Header />

      <main className="flex-1 pt-[52px] md:pt-[60px]">
        {/* PAGE HERO SECTION */}
        <section className="relative py-20 md:py-24 bg-[#EFF6FF] border-b border-[#3B82C4]/20 overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[#3B82C4]/15 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-[#1769AA]/10 blur-3xl"
          />

          <div className="container relative z-10 mx-auto px-4 md:px-6">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="max-w-3xl mx-auto text-center space-y-5"
            >
              <div className="inline-flex items-center gap-2 rounded-full bg-[#FFFFFF] border border-[#3B82C4]/30 px-4 py-1.5 shadow-sm">
                <CalendarDays
                  className="h-3.5 w-3.5 text-[#1769AA]"
                  aria-hidden="true"
                />
                <span className="font-heading text-[11px] font-bold uppercase tracking-[0.2em] text-[#1769AA]">
                  ROOTSPRING EVENTS
                </span>
              </div>

              <h1 className="font-heading font-bold text-4xl sm:text-5xl lg:text-6xl tracking-tight text-[#081D42]">
                Events &amp; Workshops
              </h1>

              <p className="font-sans text-lg md:text-xl leading-relaxed text-[#52647D]">
                Discover our journey through community events, workshops,
                campaigns and initiatives that inspire meaningful change.
              </p>
            </motion.div>
          </div>
        </section>

        {/* UPCOMING EVENTS SECTION */}
        <EventMediaSection
          id="upcoming-events"
          accentLabel="Looking Ahead"
          sectionTitle="Upcoming Events"
          sectionSubtitle="Explore the activities, workshops and initiatives happening in our communities."
          images={upcomingImages}
          videos={upcomingVideos}
          emptyTitle="No upcoming events at the moment."
          emptyDescription="Stay connected with RootSpring for updates on our upcoming activities and community initiatives."
          backgroundClassName="bg-[#FFFFFF]"
          onOpenImage={(items, idx) => handleOpenImage(items, idx, true)}
          onOpenVideo={(video) => setVideoModalState({ video, showDate: true })}
        />

        {/* PAST EVENTS SECTION */}
        <EventMediaSection
          id="past-events"
          accentLabel="Media Archive"
          sectionTitle="Past Events & Highlights"
          sectionSubtitle="Take a look back at the moments, experiences and achievements that shaped our journey."
          images={pastImages}
          videos={pastVideos}
          emptyTitle="No past event highlights available yet."
          emptyDescription="Event photographs and video highlights from RootSpring workshops will appear here once published."
          backgroundClassName="bg-[#EFF6FF]/65 border-t border-[#3B82C4]/15"
          showDates={false}
          onOpenImage={(items, idx) => handleOpenImage(items, idx, false)}
          onOpenVideo={(video) => setVideoModalState({ video, showDate: false })}
        />
      </main>

      {/* FULL-SCREEN IMAGE LIGHTBOX */}
      <ImageLightboxModal
        items={lightboxState.items}
        currentIndex={lightboxState.index}
        showDate={lightboxState.showDate}
        onClose={() =>
          setLightboxState({ items: [], index: null, showDate: true })
        }
        onNavigate={(nextIndex) =>
          setLightboxState((prev) => ({ ...prev, index: nextIndex }))
        }
      />

      {/* EMBEDDED YOUTUBE VIDEO MODAL */}
      <YouTubeVideoModal
        video={videoModalState.video}
        showDate={videoModalState.showDate}
        onClose={() => setVideoModalState({ video: null, showDate: true })}
      />

      <Footer />
    </div>
  );
}
