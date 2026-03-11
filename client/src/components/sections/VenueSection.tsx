import venueImg from "@assets/반얀트리_1773204756444.webp";

export default function VenueSection() {
  return (
    <div className="section" style={{ background: "#f8f9fb" }} data-testid="section-venue">
      <div className="container">
        <div className="section-header">
          <div className="section-label"><span>Venue</span></div>
          <h2 className="section-title">강의 장소</h2>
          <p className="section-sub">서울 중심부 프리미엄 공간에서 진행됩니다</p>
        </div>
        <div className="venue-card">
          <div className="venue-hero" style={{ backgroundImage: `url(${venueImg})`, backgroundSize: "cover", backgroundPosition: "center" }}>
            <div className="venue-hero-overlay"></div>
            <div className="venue-hero-content">
              <div className="venue-hero-badge">★★★★★ LUXURY</div>
              <div className="venue-hero-title">반얀트리 클럽 앤 스파 서울</div>
              <div className="venue-hero-sub">서울 중구 장충단로 60</div>
            </div>
          </div>
          <div className="venue-body">
            <a href="https://www.banyantree.com/ko/south-korea/club-and-spa-seoul" target="_blank" rel="noopener noreferrer" className="venue-website-link">
              <span style={{ fontSize: 18 }}>🌐</span>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: "var(--blue)" }}>공식 웹사이트</div>
                <div style={{ fontSize: 11, color: "var(--gray-400)" }}>banyantree.com</div>
              </div>
            </a>
            <div className="venue-section-label">교통편</div>
            <div className="transport-pills">
              <div className="transport-pill">🚇 동대입구역 5번 출구 · 도보 10분</div>
              <div className="transport-pill">🚗 호텔 주차 가능</div>
              <div className="transport-pill">🚌 장충체육관 정류장 · 도보 5분</div>
            </div>
            <div className="venue-section-label">시설 안내</div>
            <div className="facilities-grid">
              <div className="facility-item"><div style={{ fontSize: 16, marginBottom: 4 }}>🏊</div><div className="facility-name">피트니스 & 풀</div><div className="facility-detail">25m 실내 수영장</div><div className="facility-hours">06:00~22:00</div></div>
              <div className="facility-item"><div style={{ fontSize: 16, marginBottom: 4 }}>💆</div><div className="facility-name">스파</div><div className="facility-detail">아시아 최고급 스파</div><div className="facility-hours">10:00~22:00</div></div>
              <div className="facility-item"><div style={{ fontSize: 16, marginBottom: 4 }}>♨️</div><div className="facility-name">사우나</div><div className="facility-detail">허브 사우나실</div><div className="facility-hours">06:00~22:00</div></div>
            </div>
            <div className="venue-section-label">다이닝</div>
            <div className="dining-tags">
              <span className="dining-tag">🍽️ 그라넘 다이닝 라운지</span>
              <span className="dining-tag">🥂 페스타 바이 충후</span>
              <span className="dining-tag">🍜 멤버스 레스토랑</span>
              <span className="dining-tag">🍸 문 바</span>
              <span className="dining-tag">☕ 멤버스 라운지</span>
              <span className="dining-tag">🥐 델리앤/몽 상 클레르</span>
            </div>
            <div className="venue-class-info">
              <span style={{ fontSize: 24 }}>🎓</span>
              <div>
                <div style={{ fontSize: 14, fontWeight: 700, color: "var(--green)" }}>AI 리더십 과정 강의</div>
                <div style={{ fontSize: 12, color: "var(--gray-500)" }}>매주 목요일 오후 6시~9시 · 호텔 내 주차 가능</div>
              </div>
            </div>
            <div className="contact-grid">
              <div className="contact-item"><div className="contact-label">호텔 대표전화</div><a href="tel:+82-2-2250-8000" className="contact-value">02-2250-8000</a></div>
              <div className="contact-item"><div className="contact-label">스파 예약</div><a href="tel:+82-2-2250-8115" className="contact-value">02-2250-8115</a></div>
              <div className="contact-item"><div className="contact-label">과정 사무국</div><a href="tel:02-2011-4355" className="contact-value">02-2011-4355</a></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
