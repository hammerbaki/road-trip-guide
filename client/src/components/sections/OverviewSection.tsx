export default function OverviewSection() {
  return (
    <div className="section section-alt" data-testid="section-overview">
      <div className="container">
        <div className="section-header">
          <div className="section-label"><span>Program Overview</span></div>
          <h2 className="section-title">제1기 AI 리더십 과정</h2>
          <p style={{ fontSize: 14, color: "var(--gray-600)", maxWidth: 680, lineHeight: 1.75 }}>
            글로벌 AI 혁명이 산업과 사회 전반의 질서를 재편하는 지금, 경영자에게 필요한 것은
            <strong> 기술의 이해를 넘은 전략적 설계 역량</strong>입니다.
            본 과정은 AI와 지속가능성을 통합적으로 다루는 국내 유일의 최고위 경영자 프로그램입니다.
          </p>
        </div>
        <div className="feature-cards">
          <div className="feature-card" style={{ background: "#eaf5ee", borderColor: "#c2e0cc", borderLeftColor: "#1e7a40" }}>
            <div className="feature-icon" style={{ background: "rgba(30,122,64,0.12)" }}>🤝</div>
            <div className="feature-title">최고위급 네트워크</div>
            <div className="feature-desc">정부·기업·시민사회·학계·예술 분야 리더들과의 교류. 수료 후 총원우회 가입 및 연 5회 AI포럼으로 지속 연결</div>
            <div className="feature-tags">
              <span className="tag" style={{ background: "rgba(30,122,64,0.12)", color: "#1e7a40" }}>CEO 네트워크</span>
              <span className="tag" style={{ background: "rgba(30,122,64,0.12)", color: "#1e7a40" }}>총원우회</span>
              <span className="tag" style={{ background: "rgba(30,122,64,0.12)", color: "#1e7a40" }}>AI포럼</span>
            </div>
          </div>
          <div className="feature-card" style={{ background: "#eaf4fb", borderColor: "#b8d8f0", borderLeftColor: "#1a6fa8" }}>
            <div className="feature-icon" style={{ background: "rgba(26,111,168,0.12)" }}>🤖</div>
            <div className="feature-title">맞춤형 AI 에이전트</div>
            <div className="feature-desc">수강생 전원에게 각자의 산업·기업 환경에 맞춘 AI 에이전트를 직접 설계·개발하여 제공. 조직에 즉시 이식 가능</div>
            <div className="feature-tags">
              <span className="tag" style={{ background: "rgba(26,111,168,0.12)", color: "#1a6fa8" }}>실전 설계</span>
              <span className="tag" style={{ background: "rgba(26,111,168,0.12)", color: "#1a6fa8" }}>기업 맞춤형</span>
              <span className="tag" style={{ background: "rgba(26,111,168,0.12)", color: "#1a6fa8" }}>즉시 적용</span>
            </div>
          </div>
          <div className="feature-card" style={{ background: "#fdf6e3", borderColor: "#e8d5a0", borderLeftColor: "#b8860b" }}>
            <div className="feature-icon" style={{ background: "rgba(184,134,11,0.12)" }}>🌏</div>
            <div className="feature-title">항저우 현장 워크숍</div>
            <div className="feature-desc">5일 4박 중국 AI 첨단기업 심층 방문. 알리바바·Brain.co·Rokid·지리자동차·Unitree 등 항저우 6소룡 현장 체감</div>
            <div className="feature-tags">
              <span className="tag" style={{ background: "rgba(184,134,11,0.12)", color: "#b8860b" }}>5일 4박</span>
              <span className="tag" style={{ background: "rgba(184,134,11,0.12)", color: "#b8860b" }}>6개 기업 방문</span>
              <span className="tag" style={{ background: "rgba(184,134,11,0.12)", color: "#b8860b" }}>항저우 6소룡</span>
            </div>
          </div>
        </div>
        <div className="goal-box">
          <div className="goal-label">과정 목표</div>
          <div className="goal-text">
            <strong>AI 비즈니스 모델 수립</strong>, 기술혁신과 지속가능성을 연결하는 <strong>통합적 리더십</strong>,
            글로벌 AI 경쟁 속 한국의 전략적 역할 탐색, 정부·기업·시민사회가 함께 만드는 <strong>책임 기반 AI 리더십</strong> 모델 구축
          </div>
        </div>
        <p style={{ textAlign: "center", fontSize: 12, color: "var(--gray-400)", marginTop: 20 }}>
          매주 목요일 오후 6~9시 · 반얀트리 클럽 앤 스파 서울 · 10주 과정 · <strong style={{ color: "var(--green)" }}>환경재단 × 매일경제</strong> 공동기획
        </p>
      </div>
    </div>
  );
}
