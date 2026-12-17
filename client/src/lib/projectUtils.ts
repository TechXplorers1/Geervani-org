import type { Project } from "@shared/schema";

const DEFAULT_PROJECT_IMAGE = "/images/project_clean_water_sanitation_india.jpg";

const PROJECT_IMAGE_RULES: Array<{ pattern: RegExp; image: string }> = [
  {
    pattern: /\b(water|sanitation|handpump|hand\s*pump|hygiene)\b/i,
    image: "/images/project_clean_water_sanitation_india.jpg",
  },
  {
    pattern: /\b(digital|tablet|smart\s*classroom|computer)\b/i,
    image: "/images/project_digital_literacy_india.png",
  },
  {
    pattern: /\b(literacy|education|school|learning)\b/i,
    image: "/images/project_indian_literacy.png",
  },
  {
    pattern: /\b(women|entrepreneur|shg|livelihood|empowerment)\b/i,
    image: "/images/hero_indian_women_empowerment_v2.png",
  },
  {
    pattern: /\b(agricult|farm|rural|soil|environment)\b/i,
    image: "/images/program_rural_development.png",
  },
  {
    pattern: /\b(health|medical|clinic|hospital)\b/i,
    image: "/images/hero_indian_community_health_v2.png",
  },
  {
    pattern: /\b(youth|skill|student|leadership)\b/i,
    image: "/images/hero_indian_youth_education_v2.png",
  },
];

/** Returns an Indian-context fallback image path matched to a project's topic. */
export function getProjectFallbackImage(
  project: Partial<Pick<Project, "title" | "category" | "description">>
): string {
  const haystack = `${project.title ?? ""} ${project.category ?? ""} ${project.description ?? ""}`;
  const matched = PROJECT_IMAGE_RULES.find((rule) => rule.pattern.test(haystack));
  return matched ? matched.image : DEFAULT_PROJECT_IMAGE;
}

/** Normalizes a Project record so missing images fall back to an Indian project image. */
export function normalizeProject(project: Project): Project {
  const trimmedImage = typeof project.image === "string" ? project.image.trim() : "";
  return {
    ...project,
    image: trimmedImage || getProjectFallbackImage(project),
  };
}
