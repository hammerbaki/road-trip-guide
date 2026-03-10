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
        style={{ opacity: 1 }}
        data-testid="dynamic-viewer-init"
      >
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${bgGreenfund})`, opacity: 1 }} />
        <div className="absolute inset-0 bg-black/10" style={{ opacity: 1 }} />
      </div>
    );
  }

  const CardComponent = CARD_MAP[activeCard] || CardMain;

  return (
    <div
      className="w-full h-full flex flex-col overflow-hidden"
      style={{ opacity: 1 }}
      data-testid="dynamic-viewer"
    >
      <div
        key={activeCard}
        className="w-full h-full flex-1 min-h-0"
        style={{ opacity: 1 }}
      >
        <CardComponent isChatOpen={isChatOpen} />
      </div>
    </div>
  );
}
