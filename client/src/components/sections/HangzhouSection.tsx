import workshopImg from "@assets/샹하이항저우_modified_1773204506748.png";

export default function HangzhouSection() {
  return (
    <div className="section section-alt" data-testid="section-hangzhou">
      <div className="container">
        <div className="section-header">
          <div className="section-label"><span style={{ color: "#c0392b" }}>China AI Workshop 2026</span></div>
          <h2 className="section-title">중국 AI 기업 탐방 워크숍</h2>
          <p className="section-sub">항저우 및 상하이 주요 AI 기업 탐방 · 2026. 4. 5(일) ~ 4. 8(수) · 3박 4일</p>
        </div>
        <div className="hangzhou-hero" style={{ backgroundImage: `url(${workshopImg})`, backgroundSize: "cover", backgroundPosition: "center" }}>
          <div className="hangzhou-hero-overlay"></div>
          <div className="hangzhou-hero-content">
            <div style={{ fontSize: 12, color: "rgba(255,255,255,0.6)", marginBottom: 6 }}>항저우 + 상하이 AI 기업 현장 체감</div>
            <div style={{ fontSize: 20, fontWeight: 800, color: "#fff" }}>중국 AI 혁신의 심장부</div>
          </div>
        </div>
        <div style={{ marginBottom: 20 }}>
          <div className="venue-section-label">방문 도시 · 기업</div>
          <div className="company-pills">
            <div style={{ display: "flex", flexDirection: "column", gap: 8, flex: 1 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: "#c0392b", letterSpacing: "0.05em", marginBottom: 2 }}>항저우(杭州)</div>
              <div className="company-pill"><span className="company-tag" style={{ background: "#c0392b" }}>AI</span><span className="company-name">알리바바</span></div>
              <div className="company-pill"><span className="company-tag" style={{ background: "#e67e22" }}>ROBOT</span><span className="company-name">딥로보틱스</span></div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8, flex: 1 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: "#2980b9", letterSpacing: "0.05em", marginBottom: 2 }}>상하이(上海)</div>
              <div className="company-pill"><span className="company-tag" style={{ background: "#2980b9" }}>VISION</span><span className="company-name">센스타임</span></div>
            </div>
          </div>
        </div>
        <div className="days-grid">
          <div className="day-card" style={{ background: "#fdf0ee", borderColor: "#f5c6c0", borderLeftColor: "#c0392b" }}>
            <div className="day-header">
              <span className="day-num" style={{ background: "#c0392b" }}>항저우</span>
              <span className="day-title">중국 디지털 경제와 AI 산업의 핵심 도시</span>
            </div>
            <ul className="day-items">
              <li>🏙️ 디지털 경제와 인공지능 산업을 대표하는 중국의 핵심 기술 혁신 도시</li>
              <li>🐉 딥시크·유니트리·딥로보틱스 등 '항저우 6소룡' 혁신 생태계 집적</li>
              <li>🎓 저장대학교 중심의 산학 협력 AI 생태계</li>
            </ul>
          </div>
          <div className="day-card" style={{ background: "#fef5e7", borderColor: "#f5d5a0", borderLeftColor: "#e67e22" }}>
            <div className="day-header">
              <span className="day-num" style={{ background: "#e67e22" }}>알리바바</span>
              <span className="day-title">항저우 본사 방문</span>
            </div>
            <ul className="day-items">
              <li>🏢 세계 최대 전자상거래·클라우드·AI 기업 항저우 본사</li>
              <li>🔬 달마원(達摩院) — AI·양자공학 전문 연구기관</li>
              <li>☁️ 알리클라우드, 알리페이, 타오바오 디지털 경제 생태계 체험</li>
            </ul>
            <div style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap" }}>
              <span className="company-tag" style={{ background: "#e67e22", fontSize: 10 }}>AI</span>
              <span className="company-tag" style={{ background: "#e67e22", fontSize: 10 }}>CLOUD</span>
              <span className="company-tag" style={{ background: "#e67e22", fontSize: 10 }}>E-COMMERCE</span>
            </div>
          </div>
          <div className="day-card" style={{ background: "#fefce8", borderColor: "#f5e5a0", borderLeftColor: "#f39c12" }}>
            <div className="day-header">
              <span className="day-num" style={{ background: "#f39c12" }}>딥로보틱스</span>
              <span className="day-title">항저우 · 항저우 6소룡</span>
            </div>
            <ul className="day-items">
              <li>🤖 사족보행 로봇·휴머노이드 로봇 전문 기업 (2017년 설립)</li>
              <li>🏭 중국 최초 변전소 완전 자율 점검 실현, 산업용 로봇 선도</li>
              <li>💰 2024년 C라운드 5억 위안(약 930억 원) 조달 성공</li>
            </ul>
            <div style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap" }}>
              <span className="company-tag" style={{ background: "#f39c12", fontSize: 10 }}>ROBOT</span>
              <span className="company-tag" style={{ background: "#f39c12", fontSize: 10 }}>6소룡</span>
            </div>
          </div>
          <div className="day-card" style={{ background: "#eaf4fb", borderColor: "#b8d8f0", borderLeftColor: "#2980b9" }}>
            <div className="day-header">
              <span className="day-num" style={{ background: "#2980b9" }}>상하이</span>
              <span className="day-title">중국 AI 산업의 응용과 국제화 거점</span>
            </div>
            <ul className="day-items">
              <li>📊 AI 산업 규모 약 400억 위안(약 7.4조 원), 중국 2위</li>
              <li>🏛️ 상하이 기초모델혁신센터 — 중국 최초 대규모 AI 모델 전문 인큐베이터</li>
              <li>🌐 알리바바·텐센트·마이크로소프트·센스타임 등 글로벌 AI 생태계 집적</li>
            </ul>
          </div>
          <div className="day-card" style={{ background: "#eaf5ee", borderColor: "#c2e0cc", borderLeftColor: "#27ae60", gridColumn: "1 / -1" }}>
            <div className="day-header">
              <span className="day-num" style={{ background: "#27ae60" }}>센스타임</span>
              <span className="day-title">상하이 · 중국 대표 AI 기업</span>
            </div>
            <ul className="day-items">
              <li>👁️ 중국 컴퓨터 비전 시장 점유율 1위 (9년 연속), 중국 5대 국가급 AI 플랫폼</li>
              <li>🚗 자율주행 UniAD 모델 — CVPR 2023 최우수 논문상 수상</li>
              <li>🤖 SenseNova 생성형 AI 플랫폼 — 생성형 AI 매출 비중 77%</li>
              <li>⚡ SenseCore — 25,000 PetaFLOPS 규모 AI 컴퓨팅 인프라 보유</li>
            </ul>
            <div style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap" }}>
              <span className="company-tag" style={{ background: "#27ae60", fontSize: 10 }}>VISION</span>
              <span className="company-tag" style={{ background: "#27ae60", fontSize: 10 }}>AI PLATFORM</span>
            </div>
          </div>
        </div>
        <div className="hangzhou-info">
          <div className="hangzhou-info-grid">
            <div>
              <div className="hangzhou-info-label">참가비</div>
              <div className="hangzhou-info-value">AI 리더십 과정 참가비(1,500만원)에 3박 4일 해외 연수 비용 포함 (별도 비용 없음)</div>
            </div>
          </div>
        </div>
        <p style={{ textAlign: "center", fontSize: 12, color: "var(--gray-400)", marginTop: 16 }}>
          상세 일정은 확정 후 별도 안내 예정 · 문의: 환경재단 AI 리더십 과정 사무국 02-2011-4355 · ai@greenfund.org
        </p>
      </div>
    </div>
  );
}
