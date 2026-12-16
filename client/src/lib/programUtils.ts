import type { Program } from "@shared/schema";

export type ProgramStatus = "Active" | "Completed" | "Upcoming";
export type PublicationStatus = "Draft" | "Published" | "Unpublished";

/** Converts an array or Firebase object-map into a clean array of non-empty strings. */
export function toStringArray(value: unknown): string[] {
  if (!value) return [];
  const raw = Array.isArray(value)
    ? value
    : typeof value === "object"
      ? Object.values(value as Record<string, unknown>)
      : typeof value === "string"
        ? value.split(/\r?\n|,/g)
        : [];
  return raw
    .map((item) => (typeof item === "string" ? item.trim() : ""))
    .filter(Boolean);
}

/** Normalizes a Program record loaded from Firebase RTDB so optional CMS fields always have safe defaults. */
export function normalizeProgram(program: Program): Program {
  return {
    ...program,
    fullDescription: program.fullDescription ?? "",
    galleryImages: toStringArray(program.galleryImages),
    objectives: toStringArray(program.objectives),
    focusAreas: toStringArray(program.focusAreas),
    duration: program.duration ?? "",
    location: program.location ?? "",
    beneficiaries: program.beneficiaries ?? "",
    partners: program.partners ?? "",
    outcomes: program.outcomes ?? "",
    programStatus: (program.programStatus as ProgramStatus) ?? "Active",
    publicationStatus:
      (program.publicationStatus as PublicationStatus) ?? "Published",
    featuredOnHome: program.featuredOnHome ?? true,
  };
}

/** Legacy programs created before publicationStatus existed default to Published. */
export function isProgramPublished(program: Program): boolean {
  return (program.publicationStatus ?? "Published") === "Published";
}

/** Home Page displays only Published programs marked as Featured on Home Page. */
export function isProgramFeaturedOnHome(program: Program): boolean {
  return isProgramPublished(program) && (program.featuredOnHome ?? true) === true;
}
