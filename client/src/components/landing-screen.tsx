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
    </div>
  );
}
