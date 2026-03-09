import { useState, useEffect } from "react";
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
  const [fadeKey, setFadeKey] = useState(activeCard);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (activeCard !== fadeKey) {
      setVisible(false);
      const timer = setTimeout(() => {
        setFadeKey(activeCard);
        setVisible(true);
      }, 200);
      return () => clearTimeout(timer);
    }
  }, [activeCard, fadeKey]);

  const CardComponent = CARD_MAP[fadeKey] || CardMain;

  return (
    <div
      className="w-full h-full overflow-y-auto flex items-start justify-center p-2 sm:p-4"
      data-testid="dynamic-viewer"
    >
      <div
        className={`w-full max-w-[760px] transition-opacity duration-300 ${
          visible ? "opacity-100" : "opacity-0"
        }`}
      >
        <CardComponent />
      </div>
    </div>
  );
}
