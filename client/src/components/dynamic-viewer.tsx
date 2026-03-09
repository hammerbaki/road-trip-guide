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

const CARD_MAP: Record<string, React.ComponentType> = {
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
}

export function DynamicViewer({ activeCard }: DynamicViewerProps) {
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
      </div>
    );
  }

  const CardComponent = CARD_MAP[activeCard] || CardMain;

  return (
    <div
      className="w-full h-full overflow-y-auto flex items-start justify-center p-4 sm:p-6 md:p-8"
      data-testid="dynamic-viewer"
    >
      <div
        key={activeCard}
        className="w-full max-w-[760px] animate-card-fade-in-up"
      >
        <CardComponent />
      </div>
    </div>
  );
}
