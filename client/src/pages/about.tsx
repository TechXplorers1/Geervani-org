import { useQuery } from "@tanstack/react-query";
import {
  getEvents,
  getImpactStats,
  getPartners,
  getPrograms,
  getSiteConfig,
  getStories,
  getTeam,
  getTrustees,
} from "@/lib/rtdb";
import { isProgramPublished } from "@/lib/programUtils";
import type {
  Event,
  ImpactStat,
  Partner,
  Program,
  Staff,
  Story,
  Trustee,
} from "@shared/schema";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import AboutHeroAndStory from "@/components/about/AboutHeroAndStory";
import AboutImpactAndMission from "@/components/about/AboutImpactAndMission";
import AboutJourneyAndValues from "@/components/about/AboutJourneyAndValues";
import AboutProgramsAndStories from "@/components/about/AboutProgramsAndStories";
import AboutPeopleAndCta from "@/components/about/AboutPeopleAndCta";

type SiteConfigExtended = {
  aboutHeroSubtitle?: string;
  aboutStoryBody?: string;
  aboutMission?: string;
  aboutVision?: string;
  aboutApproach?: string;
  missionDescription?: string;
  visionDescription?: string;
  approachDescription?: string;
};

export default function About() {
  const { data: config } = useQuery<SiteConfigExtended | null>({
    queryKey: ["site-config"],
    queryFn: getSiteConfig,
  });

  const { data: programs = [] } = useQuery<Program[]>({
    queryKey: ["programs"],
    queryFn: getPrograms,
  });

  const { data: impactStats = [] } = useQuery<ImpactStat[]>({
    queryKey: ["impact-stats"],
    queryFn: getImpactStats,
  });

  const { data: stories = [] } = useQuery<Story[]>({
    queryKey: ["stories"],
    queryFn: getStories,
  });

  const { data: team = [] } = useQuery<Staff[]>({
    queryKey: ["staff"],
    queryFn: getTeam,
  });

  const { data: trustees = [] } = useQuery<Trustee[]>({
    queryKey: ["trustees"],
    queryFn: getTrustees,
  });

  const { data: partners = [] } = useQuery<Partner[]>({
    queryKey: ["partners"],
    queryFn: getPartners,
  });

  const { data: events = [] } = useQuery<Event[]>({
    queryKey: ["events"],
    queryFn: getEvents,
  });

  const publishedPrograms = programs.filter(isProgramPublished);
  const publishedEvents = events.filter(
    (e: any) =>
      (!e.status || e.status === "published") && Boolean(e.title?.trim())
  );

  // Build Journey milestones strictly from verified DB content (site_config, events, programs)
  const milestones = [
    {
      period: "Founding Conviction",
      title: "RootSpring Foundation Established",
      description:
        config?.aboutStoryBody ||
        "Established in 2026, RootSpring Foundation was born from a simple yet radical conviction: true social transformation cannot be gifted from afar—it must be nurtured from the grassroots up.",
      image: "/images/Hero_community_empowerment_scene_3c5019a0.png",
    },
    {
      period: "Core Initiatives",
      title: "Gender Equality, Youth & Community Health",
      description:
        "Launched structured community programs across women's economic empowerment, youth development & education, and primary community health.",
      image: "/images/Women_economic_empowerment_program_d8422519.png",
    },
    ...(publishedEvents.length > 0
      ? [
          {
            period: "Field Outreach",
            title: `${publishedEvents.length} Community Workshops & Camps`,
            description:
              "Delivered grassroots workshops, literacy drives, wellness camps, and vocational training sessions across rural mandals and partner schools.",
            image: "/images/Youth_education_hero_image_45adaae5.png",
          },
        ]
      : []),
    ...(publishedPrograms.some((p) =>
      p.title.toLowerCase().includes("animal")
    )
      ? [
          {
            period: "Program Expansion",
            title: "Animal Care & Welfare Initiative",
            description:
              "Expanded RootSpring's mission to community-based animal health, vaccination, rescue support, and compassionate neighborhood care.",
            image: "/images/program_animal_care_welfare.jpg",
          },
        ]
      : []),
  ];

  return (
    <div className="min-h-screen bg-[#FFFFFF] overflow-x-hidden">
      <Header transparent={true} />

      <main className="pt-0">
        <AboutHeroAndStory
          storyBody={config?.aboutStoryBody}
          heroSubtitle={config?.aboutHeroSubtitle}
        />

        <AboutImpactAndMission
          impactStats={impactStats}
          verifiedInitiativesCount={publishedPrograms.length}
          missionText={
            config?.aboutMission ||
            "To empower communities through sustainable development programs that promote gender equality, youth development and economic empowerment."
          }
          visionText={
            config?.aboutVision ||
            "A future where every community has equal access to opportunities, resources and the power to shape its own development."
          }
          approachText={
            config?.aboutApproach ||
            "We believe in community-led development, listening to local voices, partnering with communities and creating sustainable impact."
          }
        />

        <AboutJourneyAndValues milestones={milestones} />

        <AboutProgramsAndStories
          programs={publishedPrograms}
          stories={stories}
        />

        <AboutPeopleAndCta
          team={team}
          trustees={trustees}
          partners={partners}
        />
      </main>

      <Footer />
    </div>
  );
}
