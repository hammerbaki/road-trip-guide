export default function HangzhouSection() {
  return (
    <div className="section section-alt" data-testid="section-hangzhou">
      <div className="container">
        <div className="section-header">
          <div className="section-label"><span style={{ color: "#c0392b" }}>China AI Workshop 2026</span></div>
          <h2 className="section-title">중국 AI 기업 탐방 워크숍</h2>
          <p className="section-sub">항저우 + 상하이 · 2026. 4. 5(일) ~ 4. 8(수) · 3박 4일</p>
        </div>
        <div className="hangzhou-hero">
          <div className="hangzhou-hero-overlay"></div>
          <div className="hangzhou-hero-content">
            <div style={{ fontSize: 12, color: "rgba(255,255,255,0.6)", marginBottom: 6 }}>AI 전문가와 함께하는 현장 체감</div>
            <div style={{ fontSize: 20, fontWeight: 800, color: "#fff" }}>중국 AI 혁신의 두 도시</div>
          </div>
        </div>
        <div style={{ marginBottom: 20 }}>
          <div className="venue-section-label">방문 도시 및 기업</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 12 }}>
            <div style={{ background: "#fdf0ee", border: "1px solid #f5c6c0", borderRadius: 10, padding: 16 }}>
              <div style={{ fontSize: 11, color: "#c0392b", fontWeight: 700, marginBottom: 8, letterSpacing: 1 }}>항저우 (杭州)</div>
              <div className="company-pills" style={{ flexDirection: "column", gap: 6 }}>
                <div className="company-pill"><span className="company-tag" style={{ background: "#c0392b" }}>AI</span><span className="company-name">알리바바</span></div>
                <div className="company-pill"><span className="company-tag" style={{ background: "#e67e22" }}>ROBOT</span><span className="company-name">딥로보틱스</span></div>
              </div>
            </div>
            <div style={{ background: "#eaf4fb", border: "1px solid #b8d8f0", borderRadius: 10, padding: 16 }}>
              <div style={{ fontSize: 11, color: "#2980b9", fontWeight: 700, marginBottom: 8, letterSpacing: 1 }}>상하이 (上海)</div>
              <div className="company-pills" style={{ flexDirection: "column", gap: 6 }}>
                <div className="company-pill"><span className="company-tag" style={{ background: "#8e44ad" }}>VISION</span><span className="company-name">센스타임</span></div>
              </div>
            </div>
          </div>
        </div>
        <div style={{ background: "var(--gray-50)", border: "1px solid var(--gray-200)", borderRadius: 10, padding: "16px 20px", marginBottom: 16, textAlign: "center" }}>
          <div style={{ fontSize: 13, color: "var(--gray-500)", marginBottom: 4 }}>상세 일정</div>
          <div style={{ fontSize: 14, fontWeight: 600, color: "var(--gray-700)" }}>확정 후 별도 안내 예정</div>
          <div style={{ fontSize: 11, color: "var(--gray-400)", marginTop: 4 }}>AI 전문가들과 함께 AI 기술 적용 사례와 산업 전략을 현장에서 체감합니다</div>
        </div>
        <div className="hangzhou-info">
          <div className="hangzhou-info-grid">
            <div><div className="hangzhou-info-label">일정</div><div className="hangzhou-info-value">2026. 4. 5(일) ~ 4. 8(수), 3박 4일</div></div>
            <div><div className="hangzhou-info-label">참가비</div><div className="hangzhou-info-value">과정 참가비(1,500만원)에 포함</div></div>
            <div><div className="hangzhou-info-label">방문 기업</div><div className="hangzhou-info-value">알리바바, 딥로보틱스, 센스타임</div></div>
          </div>
        </div>
      </div>
    </div>
  );
}
