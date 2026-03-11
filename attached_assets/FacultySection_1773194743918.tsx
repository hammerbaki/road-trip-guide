const faculty = [
  {
    name: "김문수",
    title: "주임교수",
    org: "AI고용학회 회장",
    role: "AI 업무 지능·바이브코딩",
    photo: "/faculty/prof_0_김문수.jpg",
    highlight: true,
  },
  {
    name: "최기영",
    title: "전 과학기술정보통신부 장관",
    org: "",
    role: "미중 AI 패권·국가 전략",
    photo: "/faculty/prof_1_최기영.jpg",
  },
  {
    name: "임문영",
    title: "국가AI전략위원회 부위원장",
    org: "",
    role: "AI 산업 동향·거버넌스",
    photo: "/faculty/prof_2_임문영.jpg",
  },
  {
    name: "김정호",
    title: "KAIST 석좌교수",
    org: "",
    role: "반도체 패권·삼성전자 AI 전략",
    photo: "/faculty/prof_3_김정호.jpg",
  },
  {
    name: "이상엽",
    title: "KAIST 연구부총장",
    org: "",
    role: "AI와 바이오테크놀로지",
    photo: "/faculty/prof_4_이상엽.jpg",
  },
  {
    name: "정준선",
    title: "KAIST 교수",
    org: "",
    role: "뇌과학으로 인간을 성찰하다",
    photo: "/faculty/prof_5_정준선.jpg",
  },
  {
    name: "강정수",
    title: "블루닷AI 연구센터장",
    org: "",
    role: "AI 경제와 비즈니스 기회",
    photo: "/faculty/prof_6_강정수.jpg",
  },
  {
    name: "한재권",
    title: "한양대 로봇공학과 교수",
    org: "",
    role: "로봇과 AI 시대의 생존전략",
    photo: "/faculty/prof_7_한재권.jpg",
  },
];

export default function FacultySection() {
  return (
    <div className="section section-alt" data-testid="section-faculty">
      <div className="container">
        <div className="section-header">
          <div className="section-label"><span>2026 환경재단 · 매일경제</span></div>
          <h2 className="section-title">제1기 AI 리더십 과정 교수진</h2>
          <p className="section-sub">각 분야 최고 전문가 8인</p>
        </div>
        <div className="faculty-grid">
          {faculty.map((f) => (
            <div key={f.name} className={`faculty-card${f.highlight ? " faculty-highlight" : ""}`} data-testid={`faculty-card-${f.name}`}>
              <img
                src={f.photo}
                alt={f.name}
                className="faculty-photo"
              />
              <div className="faculty-name">{f.name}</div>
              <div className="faculty-title">{f.title}</div>
              {f.org && <div className="faculty-org">{f.org}</div>}
              <div className="faculty-role-box">
                <div className="faculty-role">{f.role}</div>
              </div>
            </div>
          ))}
        </div>
        <div className="faculty-footer">
          <p>매주 김문수 주임교수의 <strong>AI 최신 기술 브리핑</strong>(10분) 포함</p>
          <p className="faculty-footer-org">환경재단 × 매일경제 공동기획</p>
        </div>
      </div>
    </div>
  );
}
