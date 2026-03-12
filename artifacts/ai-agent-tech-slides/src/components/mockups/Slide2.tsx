export default function Slide2() {
  return (
    <div className="w-screen h-screen overflow-hidden relative" style={{ background: 'linear-gradient(180deg, #0A0E17 0%, #0F172A 100%)', fontFamily: "'Space Grotesk', sans-serif" }}>
      <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 50% 50%, rgba(56, 189, 248, 0.04) 0%, transparent 70%)' }} />

      <div className="absolute" style={{ top: '6vh', left: '6vw', right: '6vw', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6vw', marginBottom: '1vh' }}>
            <div style={{ width: '2.5vw', height: '2px', background: '#38BDF8' }} />
            <span style={{ color: '#38BDF8', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", fontWeight: 500, letterSpacing: '0.15em', textTransform: 'uppercase' }}>Overview</span>
          </div>
          <h2 style={{ color: '#F1F5F9', fontSize: '3.5vw', fontWeight: 700, letterSpacing: '-0.02em', margin: 0 }}>시스템 전체 개요</h2>
        </div>
        <span style={{ color: '#475569', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif" }}>02 / 10</span>
      </div>

      <div className="absolute" style={{ top: '22vh', left: '6vw', right: '6vw', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '2vw' }}>

        <div style={{ width: '22vw', padding: '3vh 2vw', borderRadius: '1vw', background: 'rgba(56, 189, 248, 0.06)', border: '1px solid rgba(56, 189, 248, 0.15)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6vw', marginBottom: '2vh' }}>
            <svg width="2vw" height="2vw" viewBox="0 0 24 24" fill="none" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
              <path d="M8 21h8" />
              <path d="M12 17v4" />
            </svg>
            <span style={{ color: '#38BDF8', fontSize: '1.6vw', fontWeight: 600 }}>Frontend</span>
          </div>
          <p style={{ color: '#CBD5E1', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", margin: 0, lineHeight: 1.5 }}>React + Vite</p>
          <p style={{ color: '#64748B', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", margin: '0.5vh 0 0 0', lineHeight: 1.5 }}>채팅 UI, Dynamic Viewer</p>
          <p style={{ color: '#64748B', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", margin: '0.3vh 0 0 0', lineHeight: 1.5 }}>평가 대시보드, 히스토리</p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5vh' }}>
          <svg width="3vw" height="2vw" viewBox="0 0 48 24" fill="none">
            <path d="M4 12h40" stroke="#38BDF8" strokeWidth="1.5" strokeDasharray="4 3" />
            <path d="M38 6l6 6-6 6" stroke="#38BDF8" strokeWidth="1.5" fill="none" />
          </svg>
          <span style={{ color: '#475569', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif" }}>REST API</span>
          <svg width="3vw" height="2vw" viewBox="0 0 48 24" fill="none">
            <path d="M44 12H4" stroke="#10B981" strokeWidth="1.5" strokeDasharray="4 3" />
            <path d="M10 6l-6 6 6 6" stroke="#10B981" strokeWidth="1.5" fill="none" />
          </svg>
        </div>

        <div style={{ width: '22vw', padding: '3vh 2vw', borderRadius: '1vw', background: 'rgba(16, 185, 129, 0.06)', border: '1px solid rgba(16, 185, 129, 0.15)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6vw', marginBottom: '2vh' }}>
            <svg width="2vw" height="2vw" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="2" width="20" height="8" rx="2" ry="2" />
              <rect x="2" y="14" width="20" height="8" rx="2" ry="2" />
              <line x1="6" y1="6" x2="6.01" y2="6" />
              <line x1="6" y1="18" x2="6.01" y2="18" />
            </svg>
            <span style={{ color: '#10B981', fontSize: '1.6vw', fontWeight: 600 }}>Backend</span>
          </div>
          <p style={{ color: '#CBD5E1', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", margin: 0, lineHeight: 1.5 }}>Express + Node.js</p>
          <p style={{ color: '#64748B', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", margin: '0.5vh 0 0 0', lineHeight: 1.5 }}>라우팅, 에이전트 오케스트레이션</p>
          <p style={{ color: '#64748B', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", margin: '0.3vh 0 0 0', lineHeight: 1.5 }}>세션 관리, Drizzle ORM</p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5vh' }}>
          <svg width="3vw" height="2vw" viewBox="0 0 48 24" fill="none">
            <path d="M4 12h40" stroke="#A78BFA" strokeWidth="1.5" strokeDasharray="4 3" />
            <path d="M38 6l6 6-6 6" stroke="#A78BFA" strokeWidth="1.5" fill="none" />
          </svg>
          <span style={{ color: '#475569', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif" }}>API Calls</span>
          <svg width="3vw" height="2vw" viewBox="0 0 48 24" fill="none">
            <path d="M44 12H4" stroke="#F59E0B" strokeWidth="1.5" strokeDasharray="4 3" />
            <path d="M10 6l-6 6 6 6" stroke="#F59E0B" strokeWidth="1.5" fill="none" />
          </svg>
        </div>

        <div style={{ width: '22vw', padding: '3vh 2vw', borderRadius: '1vw', background: 'rgba(167, 139, 250, 0.06)', border: '1px solid rgba(167, 139, 250, 0.15)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6vw', marginBottom: '2vh' }}>
            <svg width="2vw" height="2vw" viewBox="0 0 24 24" fill="none" stroke="#A78BFA" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
            <span style={{ color: '#A78BFA', fontSize: '1.6vw', fontWeight: 600 }}>AI Services</span>
          </div>
          <p style={{ color: '#CBD5E1', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", margin: 0, lineHeight: 1.5 }}>OpenAI GPT-4o-mini</p>
          <p style={{ color: '#64748B', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", margin: '0.5vh 0 0 0', lineHeight: 1.5 }}>Whisper STT</p>
          <p style={{ color: '#64748B', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", margin: '0.3vh 0 0 0', lineHeight: 1.5 }}>ElevenLabs TTS</p>
        </div>
      </div>

      <div className="absolute" style={{ bottom: '8vh', left: '6vw', right: '6vw', display: 'flex', justifyContent: 'center', gap: '3vw' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6vw' }}>
          <div style={{ width: '0.6vw', height: '0.6vw', borderRadius: '50%', background: '#38BDF8' }} />
          <span style={{ color: '#64748B', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif" }}>PostgreSQL (Drizzle ORM)</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6vw' }}>
          <div style={{ width: '0.6vw', height: '0.6vw', borderRadius: '50%', background: '#10B981' }} />
          <span style={{ color: '#64748B', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif" }}>RAG 지식베이스 (Markdown)</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6vw' }}>
          <div style={{ width: '0.6vw', height: '0.6vw', borderRadius: '50%', background: '#A78BFA' }} />
          <span style={{ color: '#64748B', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif" }}>JSONL 상담 사례 데이터</span>
        </div>
      </div>
    </div>
  );
}
