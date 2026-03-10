import bgGreenfund from "@assets/image_1773039624969.png";
import {
  CardMain,
  CardOverview,
  CardCurriculum,
  CardHangzhou,
  CardFaculty,
  CardNetwork,
  CardEnrollment,
  CardVenue,
} from "@/components/cards";

export interface CardProps {
  isChatOpen?: boolean;
}

const CARD_MAP: Record<string, React.ComponentType<CardProps>> = {
  card_main: CardMain,
  card_overview: CardOverview,
  card_curriculum: CardCurriculum,
  card_hangzhou: CardHangzhou,
  card_faculty: CardFaculty,
  card_network: CardNetwork,
  card_enrollment: CardEnrollment,
  card_venue: CardVenue,
};

interface DynamicViewerProps {
  activeCard: string;
  isChatOpen?: boolean;
}

export function DynamicViewer({ activeCard, isChatOpen }: DynamicViewerProps) {
  if (activeCard === "init") {
    return (
      <div
        className="w-full h-full relative overflow-hidden"
        data-testid="dynamic-viewer-init"
      >
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${bgGreenfund})` }} />
        <div className="absolute inset-0 bg-black/50" />
        <div
          className={`absolute inset-0 z-10 bg-black/60 backdrop-blur-sm transition-opacity duration-700 ${
            isChatOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
          }`}
          data-testid="focus-overlay"
        />
      </div>
    );
  }

  const CardComponent = CARD_MAP[activeCard] || CardMain;

  return (
    <div
      className="w-full h-full flex flex-col overflow-hidden relative"
      data-testid="dynamic-viewer"
    >
      <div
        className={`absolute inset-0 z-10 bg-black/60 backdrop-blur-sm transition-opacity duration-700 ${
          isChatOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
        data-testid="focus-overlay"
      />
      <div
        key={activeCard}
        className="w-full h-full flex-1 min-h-0 animate-page-crossfade relative z-20"
      >
        <CardComponent isChatOpen={isChatOpen} />
      </div>
    </div>
  );
}
