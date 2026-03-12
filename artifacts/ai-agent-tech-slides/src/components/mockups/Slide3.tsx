export default function Slide3() {
  return (
    <div className="w-screen h-screen overflow-hidden relative" style={{ background: 'linear-gradient(180deg, #0A0E17 0%, #0F172A 100%)', fontFamily: "'Space Grotesk', sans-serif" }}>
      <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 20% 80%, rgba(16, 185, 129, 0.06) 0%, transparent 50%)' }} />

      <div className="absolute" style={{ top: '6vh', left: '6vw', right: '6vw', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6vw', marginBottom: '1vh' }}>
            <div style={{ width: '2.5vw', height: '2px', background: '#10B981' }} />
            <span style={{ color: '#10B981', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", fontWeight: 500, letterSpacing: '0.15em', textTransform: 'uppercase' }}>Data Sources</span>
          </div>
          <h2 style={{ color: '#F1F5F9', fontSize: '3.5vw', fontWeight: 700, letterSpacing: '-0.02em', margin: 0 }}>활용 데이터</h2>
        </div>
        <span style={{ color: '#475569', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif" }}>03 / 10</span>
      </div>

      <div className="absolute" style={{ top: '22vh', left: '6vw', right: '6vw', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2.5vw' }}>

        <div style={{ padding: '3vh 2vw', borderRadius: '1vw', background: 'rgba(16, 185, 129, 0.05)', border: '1px solid rgba(16, 185, 129, 0.12)', position: 'relative' }}>
          <div style={{ position: 'absolute', top: '2vh', right: '1.5vw', color: '#10B981', opacity: 0.15, fontSize: '4vw', fontWeight: 800 }}>01</div>
          <div style={{ width: '3vw', height: '3vw', borderRadius: '0.6vw', background: 'rgba(16, 185, 129, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '2vh' }}>
            <svg width="1.8vw" height="1.8vw" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
              <path d="M14 2v6h6" />
            </svg>
          </div>
          <h3 style={{ color: '#F1F5F9', fontSize: '1.8vw', fontWeight: 600, margin: '0 0 1vh 0' }}>RAG 지식베이스</h3>
          <p style={{ color: '#94A3B8', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", margin: 0, lineHeight: 1.6 }}>Markdown 형식의 브랜드 정보, 제품 카탈로그, 정책 문서로 구성된 도메인 지식</p>
          <div style={{ marginTop: '1.5vh', display: 'flex', gap: '0.5vw', flexWrap: 'wrap' }}>
            <span style={{ padding: '0.4vh 0.8vw', borderRadius: '0.3vw', background: 'rgba(16, 185, 129, 0.1)', color: '#10B981', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif" }}>.md</span>
            <span style={{ padding: '0.4vh 0.8vw', borderRadius: '0.3vw', background: 'rgba(16, 185, 129, 0.1)', color: '#10B981', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif" }}>TF-IDF</span>
          </div>
        </div>

        <div style={{ padding: '3vh 2vw', borderRadius: '1vw', background: 'rgba(56, 189, 248, 0.05)', border: '1px solid rgba(56, 189, 248, 0.12)', position: 'relative' }}>
          <div style={{ position: 'absolute', top: '2vh', right: '1.5vw', color: '#38BDF8', opacity: 0.15, fontSize: '4vw', fontWeight: 800 }}>02</div>
          <div style={{ width: '3vw', height: '3vw', borderRadius: '0.6vw', background: 'rgba(56, 189, 248, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '2vh' }}>
            <svg width="1.8vw" height="1.8vw" viewBox="0 0 24 24" fill="none" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
          </div>
          <h3 style={{ color: '#F1F5F9', fontSize: '1.8vw', fontWeight: 600, margin: '0 0 1vh 0' }}>JSONL 상담 사례</h3>
          <p style={{ color: '#94A3B8', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", margin: 0, lineHeight: 1.6 }}>실제 고객 상담 기록을 기반으로 한 학습 데이터 및 참조 대화 패턴</p>
          <div style={{ marginTop: '1.5vh', display: 'flex', gap: '0.5vw', flexWrap: 'wrap' }}>
            <span style={{ padding: '0.4vh 0.8vw', borderRadius: '0.3vw', background: 'rgba(56, 189, 248, 0.1)', color: '#38BDF8', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif" }}>.jsonl</span>
            <span style={{ padding: '0.4vh 0.8vw', borderRadius: '0.3vw', background: 'rgba(56, 189, 248, 0.1)', color: '#38BDF8', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif" }}>대화쌍</span>
          </div>
        </div>

        <div style={{ padding: '3vh 2vw', borderRadius: '1vw', background: 'rgba(245, 158, 11, 0.05)', border: '1px solid rgba(245, 158, 11, 0.12)', position: 'relative' }}>
          <div style={{ position: 'absolute', top: '2vh', right: '1.5vw', color: '#F59E0B', opacity: 0.15, fontSize: '4vw', fontWeight: 800 }}>03</div>
          <div style={{ width: '3vw', height: '3vw', borderRadius: '0.6vw', background: 'rgba(245, 158, 11, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '2vh' }}>
            <svg width="1.8vw" height="1.8vw" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          </div>
          <h3 style={{ color: '#F1F5F9', fontSize: '1.8vw', fontWeight: 600, margin: '0 0 1vh 0' }}>페르소나 정의</h3>
          <p style={{ color: '#94A3B8', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", margin: 0, lineHeight: 1.6 }}>AI 에이전트 역할, 어조, 전문 분야를 정의하는 시스템 프롬프트 구성</p>
          <div style={{ marginTop: '1.5vh', display: 'flex', gap: '0.5vw', flexWrap: 'wrap' }}>
            <span style={{ padding: '0.4vh 0.8vw', borderRadius: '0.3vw', background: 'rgba(245, 158, 11, 0.1)', color: '#F59E0B', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif" }}>System Prompt</span>
          </div>
        </div>

        <div style={{ padding: '3vh 2vw', borderRadius: '1vw', background: 'rgba(167, 139, 250, 0.05)', border: '1px solid rgba(167, 139, 250, 0.12)', position: 'relative' }}>
          <div style={{ position: 'absolute', top: '2vh', right: '1.5vw', color: '#A78BFA', opacity: 0.15, fontSize: '4vw', fontWeight: 800 }}>04</div>
          <div style={{ width: '3vw', height: '3vw', borderRadius: '0.6vw', background: 'rgba(167, 139, 250, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '2vh' }}>
            <svg width="1.8vw" height="1.8vw" viewBox="0 0 24 24" fill="none" stroke="#A78BFA" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          </div>
          <h3 style={{ color: '#F1F5F9', fontSize: '1.8vw', fontWeight: 600, margin: '0 0 1vh 0' }}>세션 히스토리</h3>
          <p style={{ color: '#94A3B8', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", margin: 0, lineHeight: 1.6 }}>PostgreSQL 대화 기록 및 평가 결과, JSONL 기반 Lessons Learned</p>
          <div style={{ marginTop: '1.5vh', display: 'flex', gap: '0.5vw', flexWrap: 'wrap' }}>
            <span style={{ padding: '0.4vh 0.8vw', borderRadius: '0.3vw', background: 'rgba(167, 139, 250, 0.1)', color: '#A78BFA', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif" }}>PostgreSQL</span>
            <span style={{ padding: '0.4vh 0.8vw', borderRadius: '0.3vw', background: 'rgba(167, 139, 250, 0.1)', color: '#A78BFA', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif" }}>JSONL</span>
          </div>
        </div>
      </div>

      <div className="absolute" style={{ bottom: '5vh', left: '6vw' }}>
        <div style={{ width: '40vw', height: '1px', background: 'linear-gradient(90deg, rgba(16, 185, 129, 0.3), transparent)' }} />
      </div>
    </div>
  );
}
