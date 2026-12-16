const YOUTUBE_ID_REGEX = /^[a-zA-Z0-9_-]{11}$/;

/** Extracts an 11-character YouTube video ID from standard watch, youtu.be, shorts, live, or embed URLs. */
export function extractYouTubeVideoId(urlOrId: string): string | null {
  const trimmed = urlOrId.trim();
  if (!trimmed) return null;

  if (YOUTUBE_ID_REGEX.test(trimmed)) {
    return trimmed;
  }

  try {
    const url = new URL(trimmed);
    const host = url.hostname.replace(/^www\./, "").toLowerCase();

    if (host === "youtu.be") {
      const id = url.pathname.split("/").filter(Boolean)[0];
      return id && YOUTUBE_ID_REGEX.test(id) ? id : null;
    }

    if (
      host === "youtube.com" ||
      host === "m.youtube.com" ||
      host === "youtube-nocookie.com"
    ) {
      const v = url.searchParams.get("v");
      if (v && YOUTUBE_ID_REGEX.test(v)) return v;

      const segments = url.pathname.split("/").filter(Boolean);
      const markerIndex = segments.findIndex((seg) =>
        ["shorts", "embed", "live", "v"].includes(seg)
      );
      if (markerIndex !== -1) {
        const candidate = segments[markerIndex + 1];
        if (candidate && YOUTUBE_ID_REGEX.test(candidate)) {
          return candidate;
        }
      }
    }
  } catch {
    return null;
  }

  return null;
}

/** Builds a YouTube embed URL with optional autoplay. */
export function getYouTubeEmbedUrl(
  urlOrId: string,
  autoplay = true
): string | null {
  const videoId = extractYouTubeVideoId(urlOrId);
  if (!videoId) return null;

  const params = new URLSearchParams({
    autoplay: autoplay ? "1" : "0",
    rel: "0",
    modestbranding: "1",
  });

  return `https://www.youtube.com/embed/${videoId}?${params.toString()}`;
}

/** Returns the YouTube HQ thumbnail URL for a video URL or ID. */
export function getYouTubeThumbnailUrl(urlOrId: string): string | null {
  const videoId = extractYouTubeVideoId(urlOrId);
  if (!videoId) return null;
  return `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
}
