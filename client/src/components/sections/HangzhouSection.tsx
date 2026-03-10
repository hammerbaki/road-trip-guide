export default function HangzhouSection() {
  return (
    <div className="section section-alt" data-testid="section-hangzhou">
      <div className="container">
        <div className="section-header">
          <div className="section-label"><span style={{ color: "#c0392b" }}>CEO Club Insight Tour 2026</span></div>
          <h2 className="section-title">항저우 인사이트 투어</h2>
          <p className="section-sub">중국 AI 첨단기술 기업 심층 방문 · 2026. 4. 19(일) ~ 4. 23(목) · 5일 4박</p>
        </div>
        <div className="hangzhou-hero">
          <div className="hangzhou-hero-overlay"></div>
          <div className="hangzhou-hero-content">
            <div style={{ fontSize: 12, color: "rgba(255,255,255,0.6)", marginBottom: 6 }}>항저우 6소룡 현장 체감</div>
            <div style={{ fontSize: 20, fontWeight: 800, color: "#fff" }}>중국 AI 혁신의 심장부</div>
          </div>
        </div>
        <div style={{ marginBottom: 20 }}>
          <div className="venue-section-label">방문 기업</div>
          <div className="company-pills">
            <div className="company-pill"><span className="company-tag" style={{ background: "#34495e" }}>HUB</span><span className="company-name">저장대 혁신밸리</span></div>
            <div className="company-pill"><span className="company-tag" style={{ background: "#c0392b" }}>AI</span><span className="company-name">알리바바</span></div>
            <div className="company-pill"><span className="company-tag" style={{ background: "#8e44ad" }}>BCI</span><span className="company-name">Brain.co</span></div>
            <div className="company-pill"><span className="company-tag" style={{ background: "#2980b9" }}>AR</span><span className="company-name">Rokid</span></div>
            <div className="company-pill"><span className="company-tag" style={{ background: "#27ae60" }}>EV</span><span className="company-name">지리자동차</span></div>
            <div className="company-pill"><span className="company-tag" style={{ background: "#e67e22" }}>ROBOT</span><span className="company-name">Unitree</span></div>
          </div>
        </div>
        <div className="days-grid">
          <div className="day-card" style={{ background: "#fdf0ee", borderColor: "#f5c6c0", borderLeftColor: "#c0392b" }}>
            <div className="day-header"><span className="day-num" style={{ background: "#c0392b" }}>DAY 1</span><span className="day-title">출발 · 혁신밸리</span><span className="day-date">4/19</span></div>
            <ul className="day-items"><li>✈️ 인천 → 항저우</li><li>🏛️ 저장대 혁신밸리 + Opening Forum</li><li>🏨 FlyZoo AI호텔 체크인</li></ul>
          </div>
          <div className="day-card" style={{ background: "#fef5e7", borderColor: "#f5d5a0", borderLeftColor: "#e67e22" }}>
            <div className="day-header"><span className="day-num" style={{ background: "#e67e22" }}>DAY 2</span><span className="day-title">알리바바 본사</span><span className="day-date">4/20</span></div>
            <ul className="day-items"><li>🏢 알리바바 글로벌센터 + AI Expert Dialogue</li><li>🎭 인상서호 수상 공연 관람</li></ul>
          </div>
          <div className="day-card" style={{ background: "#fefce8", borderColor: "#f5e5a0", borderLeftColor: "#f39c12" }}>
            <div className="day-header"><span className="day-num" style={{ background: "#f39c12" }}>DAY 3</span><span className="day-title">Brain.co · Rokid</span><span className="day-date">4/21</span></div>
            <ul className="day-items"><li>🧠 Brain.co BCI 기술 체험</li><li>👓 Rokid AR/AI 스마트 글라스 체험</li><li>🌃 첸탕강 레이저쇼</li></ul>
          </div>
          <div className="day-card" style={{ background: "#eaf5ee", borderColor: "#c2e0cc", borderLeftColor: "#27ae60" }}>
            <div className="day-header"><span className="day-num" style={{ background: "#27ae60" }}>DAY 4</span><span className="day-title">지리자동차 · Unitree</span><span className="day-date">4/22</span></div>
            <ul className="day-items"><li>🚗 지리자동차 스마트공장 견학</li><li>🤖 Unitree 휴머노이드 로봇 체험</li><li>🏮 허팡제 산책 + VIP 만찬</li></ul>
          </div>
          <div className="day-card" style={{ background: "#eaf4fb", borderColor: "#b8d8f0", borderLeftColor: "#2980b9", gridColumn: "1 / -1" }}>
            <div className="day-header"><span className="day-num" style={{ background: "#2980b9" }}>DAY 5</span><span className="day-title">귀국</span><span className="day-date">4/23</span></div>
            <ul className="day-items"><li>✈️ 항저우 → 인천 (오전 도착)</li></ul>
          </div>
        </div>
        <div className="hangzhou-info">
          <div className="hangzhou-info-grid">
            <div><div className="hangzhou-info-label">참가비</div><div className="hangzhou-info-value">1인 500만원 (VAT 포함)</div></div>
            <div><div className="hangzhou-info-label">포함</div><div className="hangzhou-info-value">5성급 호텔 1인1실, 전 일정 식사, 기업 섭외비, 통역</div></div>
            <div><div className="hangzhou-info-label">불포함</div><div className="hangzhou-info-value">왕복 항공료</div></div>
          </div>
        </div>
        <p style={{ textAlign: "center", fontSize: 12, color: "var(--gray-400)", marginTop: 16 }}>문의: CEO클럽 010-2443-8983 · ceoaiinsight.com</p>
      </div>
    </div>
  );
}
