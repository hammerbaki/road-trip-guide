export default function CurriculumSection() {
  return (
    <div className="section" style={{ background: "#f8f9fb" }} data-testid="section-curriculum">
      <div className="container">
        <div className="section-header">
          <div className="section-label"><span>10-Week Curriculum</span></div>
          <h2 className="section-title">10주 커리큘럼</h2>
          <p className="section-sub">매주 목요일 오후 6시~9시 · 반얀트리 클럽 앤 스파 서울</p>
        </div>
        <div className="curriculum-grid">
          <div>
            <div className="week-item">
              <div className="week-dot-col"><div className="week-dot" style={{ background: "#aaa", border: "2px solid #ccc" }}></div><div className="week-line"></div></div>
              <div className="week-content">
                <div className="week-header"><span className="week-label" style={{ color: "#999" }}>1주</span><span className="week-date">2/26</span></div>
                <ul className="week-lectures"><li>개강식</li><li>AI 대전환 시대 — 정부·기업·시민사회의 역할</li></ul>
              </div>
            </div>
            <div className="week-item">
              <div className="week-dot-col"><div className="week-dot" style={{ background: "#aaa", border: "2px solid #ccc" }}></div><div className="week-line"></div></div>
              <div className="week-content">
                <div className="week-header"><span className="week-label" style={{ color: "#999" }}>2주</span><span className="week-date">3/5</span></div>
                <ul className="week-lectures"><li>미중 AI 패권 경쟁과 대한민국의 전략</li><li>재생에너지 확대와 전력수요 대응</li></ul>
              </div>
            </div>
            <div className="week-item">
              <div className="week-dot-col"><div className="week-dot" style={{ background: "var(--green)", border: "2px solid var(--green)", boxShadow: "0 0 8px rgba(30,122,64,0.4)" }}></div><div className="week-line"></div></div>
              <div className="week-content">
                <div className="week-header">
                  <span className="week-label" style={{ color: "var(--green)" }}>3주</span>
                  <span className="week-date">3/12</span>
                  <span className="week-badge" style={{ background: "var(--green-pale)", color: "var(--green)" }}>진행 중</span>
                </div>
                <ul className="week-lectures"><li>기후위기, 담대한 전환으로</li><li>생성 AI 시대의 알고리즘 공정성</li></ul>
              </div>
            </div>
            <div className="week-item">
              <div className="week-dot-col"><div className="week-dot" style={{ background: "transparent", border: "2px solid var(--green)" }}></div><div className="week-line"></div></div>
              <div className="week-content">
                <div className="week-header"><span className="week-label" style={{ color: "var(--green)" }}>4주</span><span className="week-date">3/19</span></div>
                <ul className="week-lectures"><li>AI 업무 지능 높이기 — 바이브코딩</li><li>AI로 진화하는 산업 생태계</li></ul>
              </div>
            </div>
            <div className="week-item">
              <div className="week-dot-col"><div className="week-dot" style={{ background: "transparent", border: "2px solid var(--green)" }}></div><div className="week-line"></div></div>
              <div className="week-content">
                <div className="week-header"><span className="week-label" style={{ color: "var(--green)" }}>5주</span><span className="week-date">3/26</span></div>
                <ul className="week-lectures"><li>반도체 패권 경쟁과 삼성전자 AI 전략</li><li>AI 경제와 비즈니스 기회</li></ul>
              </div>
            </div>
            <div className="week-item">
              <div className="week-dot-col"><div className="week-dot" style={{ background: "transparent", border: "2px solid var(--green)" }}></div><div className="week-line"></div></div>
              <div className="week-content">
                <div className="week-header"><span className="week-label" style={{ color: "var(--green)" }}>6주</span><span className="week-date">4/2</span></div>
                <ul className="week-lectures"><li>로봇과 AI 시대의 생존전략</li><li>음성인식 현재와 미래</li></ul>
              </div>
            </div>
          </div>
          <div>
            <div className="week-item">
              <div className="week-dot-col"><div className="week-dot" style={{ background: "transparent", border: "2px solid var(--green)" }}></div><div className="week-line"></div></div>
              <div className="week-content">
                <div className="week-header"><span className="week-label" style={{ color: "var(--green)" }}>7주</span><span className="week-date">4/16</span></div>
                <ul className="week-lectures"><li>AI와 바이오테크놀로지</li><li>뉴럴링크 — 뇌공학이 바꾸는 미래</li></ul>
              </div>
            </div>
            <div className="week-item">
              <div className="week-dot-col"><div className="week-dot" style={{ background: "#e8a838", border: "2px solid #e8a838" }}></div><div className="week-line"></div></div>
              <div className="week-content">
                <div className="workshop-card" style={{ background: "#fdf6e3", borderColor: "#e8d5a0", borderLeftColor: "#e8a838" }}>
                  <div className="week-header"><span className="week-label" style={{ color: "#b8860b" }}>워크숍</span><span className="week-date">4/19~23 · 5일</span></div>
                  <ul className="week-lectures"><li>항저우 인사이트 투어</li><li>알리바바·Brain.co·Rokid·지리자동차·Unitree</li></ul>
                </div>
              </div>
            </div>
            <div className="week-item">
              <div className="week-dot-col"><div className="week-dot" style={{ background: "transparent", border: "2px solid var(--green)" }}></div><div className="week-line"></div></div>
              <div className="week-content">
                <div className="week-header"><span className="week-label" style={{ color: "var(--green)" }}>8주</span><span className="week-date">4/24</span></div>
                <ul className="week-lectures"><li>AI시대 기업구조와 의사결정의 진화</li><li>맞춤형 AI 에이전트 설계 워크숍</li></ul>
              </div>
            </div>
            <div className="week-item">
              <div className="week-dot-col"><div className="week-dot" style={{ background: "transparent", border: "2px solid var(--green)" }}></div><div className="week-line"></div></div>
              <div className="week-content">
                <div className="week-header"><span className="week-label" style={{ color: "var(--green)" }}>9주</span><span className="week-date">4/30</span></div>
                <ul className="week-lectures"><li>AI 에이전트 프로토타입 발표</li><li>AI 윤리와 거버넌스</li></ul>
              </div>
            </div>
            <div className="week-item">
              <div className="week-dot-col"><div className="week-dot" style={{ background: "transparent", border: "2px solid var(--green)" }}></div></div>
              <div className="week-content">
                <div className="week-header"><span className="week-label" style={{ color: "var(--green)" }}>10주</span><span className="week-date">5/7</span></div>
                <ul className="week-lectures"><li>AI 리더십 선언문 발표</li><li>수료식 및 네트워킹</li></ul>
              </div>
            </div>
          </div>
        </div>
        <div className="curriculum-footer">
          📌 커리큘럼은 강사 사정 및 시의성에 따라 일부 변경될 수 있습니다
        </div>
      </div>
    </div>
  );
}
