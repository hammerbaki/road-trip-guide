export default function Slide1() {
  return (
    <div className="w-screen h-screen overflow-hidden relative" style={{ background: 'linear-gradient(135deg, #0A0E17 0%, #0F172A 40%, #1E1B4B 100%)', fontFamily: "'Space Grotesk', sans-serif" }}>
      <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 70% 30%, rgba(56, 189, 248, 0.08) 0%, transparent 60%), radial-gradient(ellipse at 30% 70%, rgba(16, 185, 129, 0.06) 0%, transparent 50%)' }} />

      <div className="absolute" style={{ top: '8vh', right: '8vw', width: '20vw', height: '20vw', border: '1px solid rgba(56, 189, 248, 0.1)', borderRadius: '50%' }} />
      <div className="absolute" style={{ top: '12vh', right: '12vw', width: '12vw', height: '12vw', border: '1px solid rgba(56, 189, 248, 0.06)', borderRadius: '50%' }} />

      <div className="absolute" style={{ bottom: '10vh', left: '6vw', width: '30vw', height: '1px', background: 'linear-gradient(90deg, rgba(56, 189, 248, 0.3), transparent)' }} />
      <div className="absolute" style={{ bottom: '12vh', left: '6vw', width: '18vw', height: '1px', background: 'linear-gradient(90deg, rgba(16, 185, 129, 0.2), transparent)' }} />

      <div className="absolute" style={{ top: '6vh', left: '6vw' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.8vw' }}>
          <div style={{ width: '2.5vw', height: '2.5vw', borderRadius: '0.5vw', background: 'linear-gradient(135deg, #38BDF8, #10B981)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="1.5vw" height="1.5vw" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2L2 7l10 5 10-5-10-5z" />
              <path d="M2 17l10 5 10-5" />
              <path d="M2 12l10 5 10-5" />
            </svg>
          </div>
          <span style={{ color: '#94A3B8', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", fontWeight: 500, letterSpacing: '0.1em', textTransform: 'uppercase' }}>Atlas AI Platform</span>
        </div>
      </div>

      <div className="absolute" style={{ left: '6vw', top: '50%', transform: 'translateY(-50%)', maxWidth: '65vw' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1vw', marginBottom: '3vh' }}>
          <div style={{ width: '4vw', height: '2px', background: 'linear-gradient(90deg, #38BDF8, #10B981)' }} />
          <span style={{ color: '#38BDF8', fontSize: '1.6vw', fontFamily: "'Inter', sans-serif", fontWeight: 500, letterSpacing: '0.15em', textTransform: 'uppercase' }}>Technical Architecture</span>
        </div>

        <h1 style={{ color: '#F1F5F9', fontSize: '5.5vw', fontWeight: 700, lineHeight: 1.1, letterSpacing: '-0.02em', margin: 0 }}>
          AI 에이전트 플랫폼
        </h1>
        <h1 style={{ color: '#F1F5F9', fontSize: '5.5vw', fontWeight: 700, lineHeight: 1.1, letterSpacing: '-0.02em', margin: 0 }}>
          <span style={{ background: 'linear-gradient(90deg, #38BDF8, #10B981)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>기술 구조</span>
        </h1>

        <p style={{ color: '#94A3B8', fontSize: '1.8vw', fontFamily: "'Inter', sans-serif", fontWeight: 400, marginTop: '4vh', lineHeight: 1.6, maxWidth: '50vw' }}>
          LLM 기반 대화형 AI 시스템의 아키텍처, 데이터 흐름, 처리 파이프라인
        </p>
      </div>

      <div className="absolute" style={{ bottom: '6vh', right: '6vw', textAlign: 'right' }}>
        <p style={{ color: '#475569', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif" }}>GPT-4o-mini  ·  Whisper  ·  ElevenLabs  ·  React  ·  Express</p>
      </div>
    </div>
  );
}
