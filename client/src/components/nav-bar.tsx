interface NavBarProps {
  activeSection: string;
  onNavigate: (sectionId: string) => void;
}

const links = [
  { id: "overview", label: "과정 소개" },
  { id: "curriculum", label: "커리큘럼" },
  { id: "faculty", label: "교수진" },
  { id: "venue", label: "장소" },
  { id: "hangzhou", label: "항저우 투어" },
  { id: "network", label: "네트워크" },
  { id: "enrollment", label: "모집요강" },
];

export function NavBar({ activeSection, onNavigate }: NavBarProps) {
  return (
    <nav className="site-navbar" data-testid="site-navbar">
      <div className="nav-inner">
        <div className="nav-logo" onClick={() => onNavigate("hero")} data-testid="nav-logo">
          <div className="nav-logo-badge">AI</div>
          <span className="nav-logo-text">AI 리더십 과정</span>
        </div>
        <div className="nav-links">
          {links.map((l) => (
            <button
              key={l.id}
              className={`nav-link ${activeSection === l.id ? "active" : ""}`}
              onClick={() => onNavigate(l.id)}
              data-testid={`nav-link-${l.id}`}
            >
              {l.label}
            </button>
          ))}
        </div>
        <button className="nav-cta" onClick={() => onNavigate("enrollment")} data-testid="nav-cta-enroll">
          수강 신청
        </button>
      </div>
    </nav>
  );
}
