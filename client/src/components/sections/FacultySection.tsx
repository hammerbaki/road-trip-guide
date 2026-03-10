const faculty = [
  { name: "최재천", title: "이화여대 석좌교수", org: "생명다양성재단", orgColor: "#1e7a40", avatarBg: "linear-gradient(135deg,#1e7a40,#145c2e)", initial: "최", role: "1주차 · AI 대전환 시대" },
  { name: "이광형", title: "KAIST 총장", org: "KAIST", orgColor: "#1a6fa8", avatarBg: "linear-gradient(135deg,#1a6fa8,#0d5c8f)", initial: "이", role: "2주차 · 미중 AI 패권 경쟁" },
  { name: "이회성", title: "前 IPCC 의장", org: "기후변화 전문가", orgColor: "#27ae60", avatarBg: "linear-gradient(135deg,#27ae60,#1e8449)", initial: "이", role: "3주차 · 기후위기, 담대한 전환" },
  { name: "한상기", title: "테크프론티어 대표", org: "AI 알고리즘 전문가", orgColor: "#8e44ad", avatarBg: "linear-gradient(135deg,#8e44ad,#6c3483)", initial: "한", role: "3주차 · 알고리즘 공정성" },
  { name: "류석영", title: "KAIST 교수", org: "소프트웨어공학", orgColor: "#2980b9", avatarBg: "linear-gradient(135deg,#2980b9,#1a6fa8)", initial: "류", role: "4주차 · 바이브코딩" },
  { name: "신동형", title: "디일렉 대표", org: "반도체·AI 전문 미디어", orgColor: "#e67e22", avatarBg: "linear-gradient(135deg,#e67e22,#d35400)", initial: "신", role: "5주차 · 반도체 패권 경쟁" },
  { name: "데니스 홍", title: "UCLA 교수", org: "RoMeLa 로봇연구소", orgColor: "#c0392b", avatarBg: "linear-gradient(135deg,#c0392b,#a93226)", initial: "홍", role: "6주차 · 로봇과 AI" },
  { name: "이승재", title: "AI 신약개발 전문가", org: "바이오·AI 융합", orgColor: "#16a085", avatarBg: "linear-gradient(135deg,#16a085,#1abc9c)", initial: "이", role: "7주차 · AI와 바이오테크" },
];

export default function FacultySection() {
  return (
    <div className="section section-alt" data-testid="section-faculty">
      <div className="container">
        <div className="section-header">
          <div className="section-label"><span>Distinguished Faculty</span></div>
          <h2 className="section-title">교수진</h2>
          <p className="section-sub">각 분야 최고 권위자들이 직접 강의합니다</p>
        </div>
        <div className="faculty-grid">
          {faculty.map((f) => (
            <div key={f.name} className="faculty-card">
              <div className="faculty-avatar" style={{ background: f.avatarBg }}>{f.initial}</div>
              <div className="faculty-name">{f.name}</div>
              <div className="faculty-title">{f.title}</div>
              <div className="faculty-org" style={{ color: f.orgColor }}>{f.org}</div>
              <div className="faculty-role-box">
                <div className="faculty-role">{f.role}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
