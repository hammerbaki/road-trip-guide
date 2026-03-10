interface HeroSectionProps {
  onNavigate: (sectionId: string) => void;
}

export default function HeroSection({ onNavigate }: HeroSectionProps) {
  return (
    <div className="hero-wrap" data-testid="section-hero">
      <div className="hero-orgs">
        <span className="hero-org-badge">환경재단</span>
        <span className="hero-org-x">×</span>
        <span className="hero-org-badge">매일경제</span>
      </div>
      <p className="hero-label">EXECUTIVE PROGRAM 2026 · THE 1ST COHORT</p>
      <h1 className="hero-title"><span className="accent">AI</span> 리더십 과정</h1>
      <p className="hero-sub">AI 혁신 리더십 구축과 지속가능한 대한민국을 위한 여정</p>
      <div className="hero-divider"></div>
      <div className="hero-pills">
        <div className="hero-pill">📅 2026.2.26 ~ 5.7</div>
        <div className="hero-pill">📍 반얀트리 호텔 서울</div>
        <div className="hero-pill">🕕 매주 목요일 오후 6~9시</div>
        <div className="hero-pill">🎓 10주 과정 + 항저우 워크숍</div>
      </div>
      <div className="hero-btns">
        <button className="btn-primary" onClick={() => onNavigate("enrollment")} data-testid="btn-hero-enroll">수강 신청 문의</button>
        <button className="btn-secondary" onClick={() => onNavigate("overview")} data-testid="btn-hero-overview">과정 소개 보기</button>
      </div>
      <div className="hero-status">
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div className="status-dot"></div>
          <span><strong style={{ color: "var(--green)" }}>제1기 과정 진행 중</strong> · AI 리더십 과정 AI 비서가 대기하고 있습니다</span>
        </div>
        <span className="hidden sm:inline">환경재단 × 매일경제 공동기획</span>
      </div>
    </div>
  );
}
