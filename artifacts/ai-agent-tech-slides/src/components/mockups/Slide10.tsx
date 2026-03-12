export default function Slide10() {
  return (
    <div className="w-screen h-screen overflow-hidden relative" style={{ background: 'linear-gradient(135deg, #0A0E17 0%, #0F172A 40%, #1E1B4B 100%)', fontFamily: "'Space Grotesk', sans-serif" }}>
      <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 50% 50%, rgba(56, 189, 248, 0.06) 0%, transparent 50%), radial-gradient(ellipse at 70% 80%, rgba(16, 185, 129, 0.04) 0%, transparent 40%)' }} />

      <div className="absolute" style={{ top: '15vh', right: '10vw', width: '25vw', height: '25vw', border: '1px solid rgba(56, 189, 248, 0.06)', borderRadius: '50%' }} />
      <div className="absolute" style={{ top: '20vh', right: '15vw', width: '15vw', height: '15vw', border: '1px solid rgba(16, 185, 129, 0.04)', borderRadius: '50%' }} />

      <div className="absolute" style={{ top: '6vh', left: '6vw' }}>
        <span style={{ color: '#475569', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif" }}>10 / 10</span>
      </div>

      <div className="absolute" style={{ left: '6vw', top: '18vh' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.8vw', marginBottom: '3vh' }}>
          <div style={{ width: '2.5vw', height: '2.5vw', borderRadius: '0.5vw', background: 'linear-gradient(135deg, #38BDF8, #10B981)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="1.5vw" height="1.5vw" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2L2 7l10 5 10-5-10-5z" />
              <path d="M2 17l10 5 10-5" />
              <path d="M2 12l10 5 10-5" />
            </svg>
          </div>
          <span style={{ color: '#94A3B8', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", fontWeight: 500, letterSpacing: '0.1em', textTransform: 'uppercase' }}>Atlas AI Platform</span>
        </div>

        <h2 style={{ color: '#F1F5F9', fontSize: '4vw', fontWeight: 700, letterSpacing: '-0.02em', margin: '0 0 1vh 0' }}>기술 스택 요약</h2>
        <div style={{ width: '6vw', height: '3px', background: 'linear-gradient(90deg, #38BDF8, #10B981)', borderRadius: '2px', marginBottom: '5vh' }} />
      </div>

      <div className="absolute" style={{ top: '46vh', left: '6vw', right: '6vw', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '2vw' }}>

        <div style={{ padding: '2.5vh 1.5vw', borderRadius: '0.8vw', background: 'rgba(56, 189, 248, 0.05)', border: '1px solid rgba(56, 189, 248, 0.1)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6vw', marginBottom: '1.5vh' }}>
            <div style={{ width: '0.5vw', height: '2.5vh', borderRadius: '0.2vw', background: '#38BDF8' }} />
            <span style={{ color: '#38BDF8', fontSize: '1.5vw', fontWeight: 600 }}>Frontend</span>
          </div>
          <p style={{ color: '#CBD5E1', fontSize: '1.8vw', fontFamily: "'Inter', sans-serif", fontWeight: 600, margin: '0 0 0.5vh 0' }}>React + Vite</p>
          <p style={{ color: '#64748B', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", margin: 0 }}>TypeScript, TanStack Query, Wouter</p>
        </div>

        <div style={{ padding: '2.5vh 1.5vw', borderRadius: '0.8vw', background: 'rgba(16, 185, 129, 0.05)', border: '1px solid rgba(16, 185, 129, 0.1)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6vw', marginBottom: '1.5vh' }}>
            <div style={{ width: '0.5vw', height: '2.5vh', borderRadius: '0.2vw', background: '#10B981' }} />
            <span style={{ color: '#10B981', fontSize: '1.5vw', fontWeight: 600 }}>Backend</span>
          </div>
          <p style={{ color: '#CBD5E1', fontSize: '1.8vw', fontFamily: "'Inter', sans-serif", fontWeight: 600, margin: '0 0 0.5vh 0' }}>Express + Node.js</p>
          <p style={{ color: '#64748B', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", margin: 0 }}>Drizzle ORM, PostgreSQL</p>
        </div>

        <div style={{ padding: '2.5vh 1.5vw', borderRadius: '0.8vw', background: 'rgba(167, 139, 250, 0.05)', border: '1px solid rgba(167, 139, 250, 0.1)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6vw', marginBottom: '1.5vh' }}>
            <div style={{ width: '0.5vw', height: '2.5vh', borderRadius: '0.2vw', background: '#A78BFA' }} />
            <span style={{ color: '#A78BFA', fontSize: '1.5vw', fontWeight: 600 }}>LLM</span>
          </div>
          <p style={{ color: '#CBD5E1', fontSize: '1.8vw', fontFamily: "'Inter', sans-serif", fontWeight: 600, margin: '0 0 0.5vh 0' }}>OpenAI GPT-4o-mini</p>
          <p style={{ color: '#64748B', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", margin: 0 }}>RAG, System Prompt, Evaluation</p>
        </div>

        <div style={{ padding: '2.5vh 1.5vw', borderRadius: '0.8vw', background: 'rgba(245, 158, 11, 0.05)', border: '1px solid rgba(245, 158, 11, 0.1)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6vw', marginBottom: '1.5vh' }}>
            <div style={{ width: '0.5vw', height: '2.5vh', borderRadius: '0.2vw', background: '#F59E0B' }} />
            <span style={{ color: '#F59E0B', fontSize: '1.5vw', fontWeight: 600 }}>STT</span>
          </div>
          <p style={{ color: '#CBD5E1', fontSize: '1.8vw', fontFamily: "'Inter', sans-serif", fontWeight: 600, margin: '0 0 0.5vh 0' }}>OpenAI Whisper</p>
          <p style={{ color: '#64748B', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", margin: 0 }}>gpt-4o-mini-transcribe, Whisper 폴백</p>
        </div>

        <div style={{ padding: '2.5vh 1.5vw', borderRadius: '0.8vw', background: 'rgba(56, 189, 248, 0.05)', border: '1px solid rgba(56, 189, 248, 0.1)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6vw', marginBottom: '1.5vh' }}>
            <div style={{ width: '0.5vw', height: '2.5vh', borderRadius: '0.2vw', background: '#38BDF8' }} />
            <span style={{ color: '#38BDF8', fontSize: '1.5vw', fontWeight: 600 }}>TTS</span>
          </div>
          <p style={{ color: '#CBD5E1', fontSize: '1.8vw', fontFamily: "'Inter', sans-serif", fontWeight: 600, margin: '0 0 0.5vh 0' }}>ElevenLabs</p>
          <p style={{ color: '#64748B', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", margin: 0 }}>Streaming, Multi-Voice</p>
        </div>

        <div style={{ padding: '2.5vh 1.5vw', borderRadius: '0.8vw', background: 'rgba(16, 185, 129, 0.05)', border: '1px solid rgba(16, 185, 129, 0.1)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6vw', marginBottom: '1.5vh' }}>
            <div style={{ width: '0.5vw', height: '2.5vh', borderRadius: '0.2vw', background: '#10B981' }} />
            <span style={{ color: '#10B981', fontSize: '1.5vw', fontWeight: 600 }}>Data</span>
          </div>
          <p style={{ color: '#CBD5E1', fontSize: '1.8vw', fontFamily: "'Inter', sans-serif", fontWeight: 600, margin: '0 0 0.5vh 0' }}>Drizzle ORM</p>
          <p style={{ color: '#64748B', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", margin: 0 }}>PostgreSQL, JSONL, Markdown</p>
        </div>
      </div>

      <div className="absolute" style={{ bottom: '6vh', left: '6vw', right: '6vw', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ width: '30vw', height: '1px', background: 'linear-gradient(90deg, rgba(56, 189, 248, 0.3), transparent)' }} />
        <p style={{ color: '#475569', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif" }}>Atlas AI Platform  ·  Technical Architecture</p>
      </div>
    </div>
  );
}
