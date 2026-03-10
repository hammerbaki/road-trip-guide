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
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${bgGreenfund})` }}
        />
        <div className="absolute inset-0 bg-black/50" />
        <div
          className={`absolute inset-0 z-10 bg-black/60 backdrop-blur-sm transition-opacity duration-700 pointer-events-none ${
            isChatOpen ? "opacity-100" : "opacity-0 invisible"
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
        key={activeCard}
        className="w-full h-full flex-1 min-h-0 animate-page-crossfade"
      >
        <CardComponent isChatOpen={isChatOpen} />
      </div>
      <div
        className={`absolute inset-0 z-10 bg-black/60 backdrop-blur-sm transition-opacity duration-700 pointer-events-none ${
          isChatOpen ? "opacity-100" : "opacity-0 invisible"
        }`}
        data-testid="focus-overlay"
      />
    </div>
  );
}
