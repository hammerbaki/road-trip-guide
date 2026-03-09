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

        <div className="absolute bottom-8 right-8 z-10 animate-float" data-testid="init-guide-bubble">
          <div className="relative bg-white/90 backdrop-blur-md rounded-2xl px-5 py-4 shadow-xl max-w-[280px]">
            <p className="text-sm text-gray-800 leading-relaxed font-medium">
              🎙️ 하단의 마이크 버튼을 눌러 AI 비서와의 대화를 시작해 보세요.
            </p>
            <div className="absolute -bottom-2 right-6 w-4 h-4 bg-white/90 rotate-45 rounded-sm" />
          </div>
        </div>
      </div>
    );
  }

  const CardComponent = CARD_MAP[activeCard] || CardMain;

  return (
    <div
      className="w-full h-full overflow-y-auto flex items-start justify-center p-2 sm:p-4"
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
