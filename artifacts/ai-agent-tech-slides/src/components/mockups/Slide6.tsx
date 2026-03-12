export default function Slide6() {
  return (
    <div className="w-screen h-screen overflow-hidden relative" style={{ background: 'linear-gradient(180deg, #0A0E17 0%, #0F172A 100%)', fontFamily: "'Space Grotesk', sans-serif" }}>
      <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 30% 50%, rgba(56, 189, 248, 0.04) 0%, transparent 50%), radial-gradient(ellipse at 70% 50%, rgba(16, 185, 129, 0.04) 0%, transparent 50%)' }} />

      <div className="absolute" style={{ top: '6vh', left: '6vw', right: '6vw', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6vw', marginBottom: '1vh' }}>
            <div style={{ width: '2.5vw', height: '2px', background: 'linear-gradient(90deg, #38BDF8, #10B981)' }} />
            <span style={{ color: '#38BDF8', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", fontWeight: 500, letterSpacing: '0.15em', textTransform: 'uppercase' }}>Conversation Modes</span>
          </div>
          <h2 style={{ color: '#F1F5F9', fontSize: '3.5vw', fontWeight: 700, letterSpacing: '-0.02em', margin: 0 }}>대화 모드</h2>
        </div>
        <span style={{ color: '#475569', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif" }}>06 / 10</span>
      </div>

      <div className="absolute" style={{ top: '22vh', left: '6vw', right: '6vw', display: 'flex', gap: '3vw' }}>

        <div style={{ flex: 1, borderRadius: '1vw', overflow: 'hidden', border: '1px solid rgba(56, 189, 248, 0.15)' }}>
          <div style={{ padding: '2.5vh 2vw', background: 'rgba(56, 189, 248, 0.08)', borderBottom: '1px solid rgba(56, 189, 248, 0.1)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.8vw' }}>
              <div style={{ width: '3vw', height: '3vw', borderRadius: '50%', background: 'rgba(56, 189, 248, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="1.6vw" height="1.6vw" viewBox="0 0 24 24" fill="none" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              </div>
              <div>
                <h3 style={{ color: '#F1F5F9', fontSize: '2vw', fontWeight: 700, margin: 0 }}>Manual Mode</h3>
                <p style={{ color: '#38BDF8', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", margin: 0 }}>직접 질의 모드</p>
              </div>
            </div>
          </div>
          <div style={{ padding: '3vh 2vw', background: 'rgba(56, 189, 248, 0.03)' }}>
            <div style={{ marginBottom: '3vh' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1.5vw', marginBottom: '2vh' }}>
                <div style={{ width: '3vw', height: '3vw', borderRadius: '0.5vw', background: 'rgba(56, 189, 248, 0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg width="1.5vw" height="1.5vw" viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                </div>
                <div style={{ flex: 1, padding: '1vh 1vw', borderRadius: '0.4vw', background: 'rgba(56, 189, 248, 0.06)', border: '1px solid rgba(56, 189, 248, 0.1)' }}>
                  <p style={{ color: '#CBD5E1', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", margin: 0 }}>사용자가 직접 메시지 입력</p>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'center', margin: '1vh 0' }}>
                <svg width="1.5vw" height="2vh" viewBox="0 0 20 24" fill="none">
                  <path d="M10 2v20" stroke="#38BDF8" strokeWidth="1.5" strokeDasharray="3 3" />
                  <path d="M4 18l6 6 6-6" stroke="#38BDF8" strokeWidth="1.5" fill="none" />
                </svg>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1.5vw' }}>
                <div style={{ width: '3vw', height: '3vw', borderRadius: '0.5vw', background: 'rgba(56, 189, 248, 0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg width="1.5vw" height="1.5vw" viewBox="0 0 24 24" fill="none" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 2L2 7l10 5 10-5-10-5z" />
                    <path d="M2 17l10 5 10-5" />
                  </svg>
                </div>
                <div style={{ flex: 1, padding: '1vh 1vw', borderRadius: '0.4vw', background: 'rgba(56, 189, 248, 0.06)', border: '1px solid rgba(56, 189, 248, 0.1)' }}>
                  <p style={{ color: '#CBD5E1', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", margin: 0 }}>Atlas AI가 응답 생성</p>
                </div>
              </div>
            </div>
            <p style={{ color: '#94A3B8', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", margin: 0, lineHeight: 1.6 }}>텍스트 입력 또는 음성(STT)으로 질문하고, AI가 RAG 기반 응답 제공</p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center' }}>
          <div style={{ padding: '1.5vh 1vw', borderRadius: '0.5vw', background: 'rgba(148, 163, 184, 0.06)', border: '1px solid rgba(148, 163, 184, 0.1)' }}>
            <span style={{ color: '#64748B', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", fontWeight: 500 }}>VS</span>
          </div>
        </div>

        <div style={{ flex: 1, borderRadius: '1vw', overflow: 'hidden', border: '1px solid rgba(16, 185, 129, 0.15)' }}>
          <div style={{ padding: '2.5vh 2vw', background: 'rgba(16, 185, 129, 0.08)', borderBottom: '1px solid rgba(16, 185, 129, 0.1)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.8vw' }}>
              <div style={{ width: '3vw', height: '3vw', borderRadius: '50%', background: 'rgba(16, 185, 129, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="1.6vw" height="1.6vw" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
              </div>
              <div>
                <h3 style={{ color: '#F1F5F9', fontSize: '2vw', fontWeight: 700, margin: 0 }}>AI Auto Mode</h3>
                <p style={{ color: '#10B981', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", margin: 0 }}>자동 대화 모드</p>
              </div>
            </div>
          </div>
          <div style={{ padding: '3vh 2vw', background: 'rgba(16, 185, 129, 0.03)' }}>
            <div style={{ marginBottom: '3vh' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1.5vw', marginBottom: '2vh' }}>
                <div style={{ width: '3vw', height: '3vw', borderRadius: '0.5vw', background: 'rgba(245, 158, 11, 0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg width="1.5vw" height="1.5vw" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                  </svg>
                </div>
                <div style={{ flex: 1, padding: '1vh 1vw', borderRadius: '0.4vw', background: 'rgba(245, 158, 11, 0.06)', border: '1px solid rgba(245, 158, 11, 0.1)' }}>
                  <p style={{ color: '#CBD5E1', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", margin: 0 }}>Client AI가 자동 질문 생성</p>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'center', margin: '1vh 0' }}>
                <svg width="1.5vw" height="2vh" viewBox="0 0 20 24" fill="none">
                  <path d="M10 2v20" stroke="#10B981" strokeWidth="1.5" strokeDasharray="3 3" />
                  <path d="M4 18l6 6 6-6" stroke="#10B981" strokeWidth="1.5" fill="none" />
                </svg>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1.5vw' }}>
                <div style={{ width: '3vw', height: '3vw', borderRadius: '0.5vw', background: 'rgba(16, 185, 129, 0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg width="1.5vw" height="1.5vw" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 2L2 7l10 5 10-5-10-5z" />
                    <path d="M2 17l10 5 10-5" />
                  </svg>
                </div>
                <div style={{ flex: 1, padding: '1vh 1vw', borderRadius: '0.4vw', background: 'rgba(16, 185, 129, 0.06)', border: '1px solid rgba(16, 185, 129, 0.1)' }}>
                  <p style={{ color: '#CBD5E1', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", margin: 0 }}>Atlas AI가 응답 생성</p>
                </div>
              </div>
            </div>
            <p style={{ color: '#94A3B8', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", margin: 0, lineHeight: 1.6 }}>두 AI 에이전트가 자동으로 대화하며, 다양한 시나리오를 시뮬레이션</p>
          </div>
        </div>
      </div>

      <div className="absolute" style={{ bottom: '5vh', left: '6vw' }}>
        <div style={{ width: '40vw', height: '1px', background: 'linear-gradient(90deg, rgba(56, 189, 248, 0.2), rgba(16, 185, 129, 0.2), transparent)' }} />
      </div>
    </div>
  );
}
