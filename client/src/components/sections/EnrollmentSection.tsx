export default function EnrollmentSection() {
  return (
    <div className="section section-alt" data-testid="section-enrollment">
      <div className="container">
        <div className="section-header">
          <div className="section-label"><span>Enrollment</span></div>
          <h2 className="section-title">모집요강</h2>
          <p className="section-sub">제1기 AI 리더십 과정 수강생 모집</p>
        </div>
        <div className="info-grid">
          <div className="info-card" style={{ background: "var(--gray-50)", borderColor: "var(--gray-200)" }}>
            <div className="info-icon">📅</div>
            <div className="info-label">기간</div>
            <div className="info-value" style={{ color: "var(--navy)" }}>2026. 2. 26 ~ 5. 7</div>
            <div className="info-sub">매주 목요일, 10주</div>
          </div>
          <div className="info-card" style={{ background: "var(--gray-50)", borderColor: "var(--gray-200)" }}>
            <div className="info-icon">🕕</div>
            <div className="info-label">시간</div>
            <div className="info-value" style={{ color: "var(--navy)" }}>오후 6시 ~ 9시</div>
            <div className="info-sub">매주 목요일 저녁</div>
          </div>
          <div className="info-card" style={{ background: "var(--gray-50)", borderColor: "var(--gray-200)" }}>
            <div className="info-icon">📍</div>
            <div className="info-label">장소</div>
            <div className="info-value" style={{ color: "var(--navy)" }}>반얀트리 호텔</div>
            <div className="info-sub">서울 중구 장충단로 60</div>
          </div>
          <div className="info-card" style={{ background: "var(--green-pale)", borderColor: "var(--green-mid)" }}>
            <div className="info-icon">💰</div>
            <div className="info-label">참가비</div>
            <div className="info-value" style={{ color: "var(--green)" }}>1인 1,500만원</div>
            <div className="info-sub">해외 워크숍 비용 포함</div>
          </div>
        </div>
        <div className="enroll-two-col">
          <div>
            <div className="qual-label">지원 자격</div>
            <ul className="qual-list">
              <li><span className="qual-dot"></span>AI 전환을 추진하는 기업 최고경영자</li>
              <li><span className="qual-dot"></span>AI 생태계 구축을 위한 정책입안 공직자</li>
              <li><span className="qual-dot"></span>AI 금융·디지털 혁신을 선도하는 금융기관장</li>
              <li><span className="qual-dot"></span>기후·에너지·AI 윤리 분야 학계 및 시민단체 대표</li>
              <li><span className="qual-dot"></span>글로벌 AI 규제·거버넌스 분야 법률가</li>
            </ul>
          </div>
          <div>
            <div className="steps-label">신청 절차</div>
            <div className="steps-row">
              <div className="step-item"><div className="step-icon">📝</div><div className="step-label">원서접수</div></div>
              <span className="step-arrow">▸</span>
              <div className="step-item"><div className="step-icon">📋</div><div className="step-label">서류전형</div></div>
              <span className="step-arrow">▸</span>
              <div className="step-item"><div className="step-icon">✅</div><div className="step-label">합격발표</div></div>
              <span className="step-arrow">▸</span>
              <div className="step-item"><div className="step-icon">🎓</div><div className="step-label">등록</div></div>
            </div>
          </div>
        </div>
        <div className="cta-row">
          <a href="mailto:ai@greenfund.org?subject=[AI 리더십 과정] 수강 신청 문의&body=안녕하세요.%0A%0A제1기 AI 리더십 과정에 관심이 있어 문의드립니다.%0A%0A이름:%0A소속/직위:%0A연락처:%0A%0A감사합니다." className="cta-primary" data-testid="btn-email-enroll">
            ✉️ 이메일 신청 (ai@greenfund.org)
          </a>
          <a href="tel:02-2011-4355" className="cta-secondary" data-testid="btn-phone-enroll">
            📞 전화 문의 (02-2011-4355)
          </a>
        </div>
        <div className="contact-box">
          <div className="contact-row">
            <span>📧 <a href="mailto:ai@greenfund.org">ai@greenfund.org</a></span>
            <span>📞 02-2011-4355, 4369, 4304</span>
          </div>
          <div className="contact-bank">🏦 기업은행 035-064530-01-052 (환경재단)</div>
        </div>
      </div>
    </div>
  );
}
