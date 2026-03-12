export default function Slide8() {
  return (
    <div className="w-screen h-screen overflow-hidden relative" style={{ background: 'linear-gradient(180deg, #0A0E17 0%, #0F172A 100%)', fontFamily: "'Space Grotesk', sans-serif" }}>
      <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 50% 40%, rgba(167, 139, 250, 0.04) 0%, transparent 50%)' }} />

      <div className="absolute" style={{ top: '6vh', left: '6vw', right: '6vw', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6vw', marginBottom: '1vh' }}>
            <div style={{ width: '2.5vw', height: '2px', background: '#A78BFA' }} />
            <span style={{ color: '#A78BFA', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", fontWeight: 500, letterSpacing: '0.15em', textTransform: 'uppercase' }}>UI Components</span>
          </div>
          <h2 style={{ color: '#F1F5F9', fontSize: '3.5vw', fontWeight: 700, letterSpacing: '-0.02em', margin: 0 }}>UI 구성 요소</h2>
        </div>
        <span style={{ color: '#475569', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif" }}>08 / 10</span>
      </div>

      <div className="absolute" style={{ top: '24vh', left: '6vw', right: '6vw', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2vw' }}>

        <div style={{ padding: '3vh 2vw', borderRadius: '0.8vw', background: 'rgba(167, 139, 250, 0.05)', border: '1px solid rgba(167, 139, 250, 0.12)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.8vw', marginBottom: '2vh' }}>
            <div style={{ width: '3vw', height: '3vw', borderRadius: '0.5vw', background: 'rgba(167, 139, 250, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="1.6vw" height="1.6vw" viewBox="0 0 24 24" fill="none" stroke="#A78BFA" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
            </div>
            <h3 style={{ color: '#F1F5F9', fontSize: '1.8vw', fontWeight: 600, margin: 0 }}>히스토리 사이드바</h3>
          </div>
          <p style={{ color: '#94A3B8', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", margin: 0, lineHeight: 1.5 }}>세션 목록, 대화 기록 탐색, 이전 상담 불러오기</p>
        </div>

        <div style={{ padding: '3vh 2vw', borderRadius: '0.8vw', background: 'rgba(56, 189, 248, 0.05)', border: '1px solid rgba(56, 189, 248, 0.12)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.8vw', marginBottom: '2vh' }}>
            <div style={{ width: '3vw', height: '3vw', borderRadius: '0.5vw', background: 'rgba(56, 189, 248, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="1.6vw" height="1.6vw" viewBox="0 0 24 24" fill="none" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
            </div>
            <h3 style={{ color: '#F1F5F9', fontSize: '1.8vw', fontWeight: 600, margin: 0 }}>채팅 패널</h3>
          </div>
          <p style={{ color: '#94A3B8', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", margin: 0, lineHeight: 1.5 }}>실시간 대화, 음성 입력, Manual/Auto 모드 전환</p>
        </div>

        <div style={{ padding: '3vh 2vw', borderRadius: '0.8vw', background: 'rgba(245, 158, 11, 0.05)', border: '1px solid rgba(245, 158, 11, 0.12)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.8vw', marginBottom: '2vh' }}>
            <div style={{ width: '3vw', height: '3vw', borderRadius: '0.5vw', background: 'rgba(245, 158, 11, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="1.6vw" height="1.6vw" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
                <path d="M8 21h8" />
                <path d="M12 17v4" />
              </svg>
            </div>
            <h3 style={{ color: '#F1F5F9', fontSize: '1.8vw', fontWeight: 600, margin: 0 }}>Dynamic Viewer</h3>
          </div>
          <p style={{ color: '#94A3B8', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", margin: 0, lineHeight: 1.5 }}>섹션 슬라이드, 브랜드 컨텐츠, 카드 기반 네비게이션</p>
        </div>

        <div style={{ padding: '3vh 2vw', borderRadius: '0.8vw', background: 'rgba(16, 185, 129, 0.05)', border: '1px solid rgba(16, 185, 129, 0.12)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.8vw', marginBottom: '2vh' }}>
            <div style={{ width: '3vw', height: '3vw', borderRadius: '0.5vw', background: 'rgba(16, 185, 129, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="1.6vw" height="1.6vw" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
            </div>
            <h3 style={{ color: '#F1F5F9', fontSize: '1.8vw', fontWeight: 600, margin: 0 }}>평가 대시보드</h3>
          </div>
          <p style={{ color: '#94A3B8', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", margin: 0, lineHeight: 1.5 }}>세션 점수, 강점/개선점 분석, Lessons Learned 열람</p>
        </div>
      </div>

      <div className="absolute" style={{ bottom: '5vh', left: '6vw' }}>
        <div style={{ width: '40vw', height: '1px', background: 'linear-gradient(90deg, rgba(167, 139, 250, 0.3), transparent)' }} />
      </div>
    </div>
  );
}
