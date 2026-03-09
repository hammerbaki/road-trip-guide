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
        className="w-full h-full relative flex items-center justify-center"
        data-testid="dynamic-viewer-init"
      >
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${bgGreenfund})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/55 to-black/75" />
        <div className="relative z-10 text-center px-6 animate-card-fade-in-up">
          <p className="text-white/50 text-xs tracking-[0.3em] uppercase mb-4 font-medium">
            환경재단 × 매일경제
          </p>
          <h1 className="text-white text-2xl sm:text-3xl md:text-4xl font-bold leading-snug tracking-tight">
            제1기 AI 리더십 과정
          </h1>
          <p className="text-white/80 text-base sm:text-lg mt-2 font-light">
            AI 비서
          </p>
          <div className="mt-10 flex flex-col items-center gap-2">
            <span className="inline-block w-8 h-[1px] bg-white/30" />
            <p className="text-white/45 text-xs sm:text-sm tracking-wide">
              좌측 하단의 시작 버튼을 눌러 시뮬레이션을 시작하십시오.
            </p>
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
