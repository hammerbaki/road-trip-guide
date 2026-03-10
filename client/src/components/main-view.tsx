import { NavBar } from "@/components/nav-bar";
import {
  HeroSection,
  OverviewSection,
  CurriculumSection,
  FacultySection,
  VenueSection,
  HangzhouSection,
  NetworkSection,
  EnrollmentSection,
} from "@/components/sections";

export const CARD_TO_SECTION: Record<string, string> = {
  card_main: "hero",
  card_overview: "overview",
  card_curriculum: "curriculum",
  card_faculty: "faculty",
  card_venue: "venue",
  card_hangzhou: "hangzhou",
  card_network: "network",
  card_enrollment: "enrollment",
};

interface MainViewProps {
  activeSection: string;
  onNavigate: (sectionId: string) => void;
}

const sections = [
  { id: "hero", component: HeroSection },
  { id: "overview", component: OverviewSection },
  { id: "curriculum", component: CurriculumSection },
  { id: "faculty", component: FacultySection },
  { id: "venue", component: VenueSection },
  { id: "hangzhou", component: HangzhouSection },
  { id: "network", component: NetworkSection },
  { id: "enrollment", component: EnrollmentSection },
];

export function MainView({ activeSection, onNavigate }: MainViewProps) {
  return (
    <div className="site-section" style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden", background: "#f8f9fb" }} data-testid="main-view">
      <NavBar activeSection={activeSection} onNavigate={onNavigate} />
      <div style={{ position: "relative", width: "100%", height: "100%", marginTop: 0 }}>
        {sections.map((s) => {
          const SectionComponent = s.component;
          const isHero = s.id === "hero";
          return (
            <div
              key={s.id}
              className={`section-slide ${s.id === activeSection ? "active" : ""}`}
              style={{ paddingTop: isHero ? 0 : 60 }}
            >
              {isHero ? (
                <SectionComponent onNavigate={onNavigate} />
              ) : (
                <SectionComponent />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
