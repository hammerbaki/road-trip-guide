import kgreenBg from "@assets/kgreen_background_1773116986708.png";

interface LandingScreenProps {
  onEnter: () => void;
}

export function LandingScreen({ onEnter }: LandingScreenProps) {
  return (
    <div className="landing-screen" data-testid="landing-screen">
      <img
        src={kgreenBg}
        alt="K-GREEN FOUNDATION"
        className="landing-bg"
      />
      <button
        className="landing-enter-btn"
        onClick={onEnter}
        data-testid="btn-landing-enter"
      >
        AI 리더십 1기 START ∨
      </button>
    </div>
  );
}
