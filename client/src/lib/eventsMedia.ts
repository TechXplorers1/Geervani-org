import type { Event } from "@shared/schema";
import { extractYouTubeVideoId, getYouTubeThumbnailUrl } from "./youtube";

export interface RawEventRecord extends Event {
  category?: string;
  videoUrl?: string;
  thumbnailUrl?: string;
  status?: string;
}

export interface EventImageItem {
  id: string;
  imageUrl: string;
  title: string;
  date: string;
  description: string;
  category?: string;
  location?: string;
}

export interface EventVideoItem {
  id: string;
  youtubeUrl: string;
  thumbnailUrl: string;
  title: string;
  date: string;
  description: string;
  category?: string;
  location?: string;
}

/** Splits verified published events into separate Upcoming and Past image & video datasets. */
export function buildEventMediaDatasets(rawEvents: RawEventRecord[] = []) {
  const now = Date.now();

  const validEvents = rawEvents.filter((event) => {
    const hasTitle = Boolean(event.title && event.title.trim().length > 0);
    const isVisible =
      !event.status || event.status.toLowerCase() === "published";
    const parsedTime = new Date(event.date).getTime();
    return hasTitle && isVisible && !Number.isNaN(parsedTime);
  });

  const upcomingEvents = validEvents
    .filter((e) => new Date(e.date).getTime() >= now)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const pastEvents = validEvents
    .filter((e) => new Date(e.date).getTime() < now)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const toImageItems = (list: RawEventRecord[]): EventImageItem[] =>
    list
      .filter((e) => Boolean(e.image && e.image.trim().length > 0))
      .map((e) => ({
        id: e.id,
        imageUrl: e.image,
        title: e.title,
        date: String(e.date),
        description: e.description || "",
        category: e.category,
        location: e.location,
      }));

  const toVideoItems = (list: RawEventRecord[]): EventVideoItem[] =>
    list
      .filter(
        (e) =>
          Boolean(e.videoUrl && extractYouTubeVideoId(e.videoUrl) !== null)
      )
      .map((e) => {
        const ytThumb = getYouTubeThumbnailUrl(e.videoUrl!) || "";
        return {
          id: e.id,
          youtubeUrl: e.videoUrl!,
          thumbnailUrl: e.thumbnailUrl || e.image || ytThumb,
          title: e.title,
          date: String(e.date),
          description: e.description || "",
          category: e.category,
          location: e.location,
        };
      });

  return {
    upcomingImages: toImageItems(upcomingEvents),
    upcomingVideos: toVideoItems(upcomingEvents),
    pastImages: toImageItems(pastEvents),
    pastVideos: toVideoItems(pastEvents),
  };
}
