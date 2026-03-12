export default function Slide9() {
  return (
    <div className="w-screen h-screen overflow-hidden relative" style={{ background: 'linear-gradient(180deg, #0A0E17 0%, #0F172A 100%)', fontFamily: "'Space Grotesk', sans-serif" }}>
      <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 40% 60%, rgba(245, 158, 11, 0.05) 0%, transparent 50%)' }} />

      <div className="absolute" style={{ top: '6vh', left: '6vw', right: '6vw', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6vw', marginBottom: '1vh' }}>
            <div style={{ width: '2.5vw', height: '2px', background: '#F59E0B' }} />
            <span style={{ color: '#F59E0B', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", fontWeight: 500, letterSpacing: '0.15em', textTransform: 'uppercase' }}>Evaluation System</span>
          </div>
          <h2 style={{ color: '#F1F5F9', fontSize: '3.5vw', fontWeight: 700, letterSpacing: '-0.02em', margin: 0 }}>평가 시스템</h2>
        </div>
        <span style={{ color: '#475569', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif" }}>09 / 10</span>
      </div>

      <div className="absolute" style={{ top: '24vh', left: '6vw', right: '6vw' }}>

        <div style={{ display: 'flex', alignItems: 'stretch', gap: '1.5vw', marginBottom: '4vh' }}>

          <div style={{ flex: 1, padding: '2.5vh 1.5vw', borderRadius: '0.8vw', background: 'rgba(56, 189, 248, 0.06)', border: '1px solid rgba(56, 189, 248, 0.12)', textAlign: 'center' }}>
            <div style={{ width: '3vw', height: '3vw', borderRadius: '50%', background: 'rgba(56, 189, 248, 0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5vh' }}>
              <svg width="1.6vw" height="1.6vw" viewBox="0 0 24 24" fill="none" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
            </div>
            <h3 style={{ color: '#F1F5F9', fontSize: '1.6vw', fontWeight: 600, margin: '0 0 0.5vh 0' }}>대화 종료</h3>
            <p style={{ color: '#94A3B8', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", margin: 0 }}>전체 대화 로그 수집</p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center' }}>
            <svg width="3vw" height="2vw" viewBox="0 0 48 24" fill="none">
              <path d="M4 12h40" stroke="#F59E0B" strokeWidth="1.5" strokeDasharray="4 3" />
              <path d="M38 6l6 6-6 6" stroke="#F59E0B" strokeWidth="1.5" fill="none" />
            </svg>
          </div>

          <div style={{ flex: 1, padding: '2.5vh 1.5vw', borderRadius: '0.8vw', background: 'rgba(245, 158, 11, 0.08)', border: '1px solid rgba(245, 158, 11, 0.15)', textAlign: 'center' }}>
            <div style={{ width: '3vw', height: '3vw', borderRadius: '50%', background: 'rgba(245, 158, 11, 0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5vh' }}>
              <svg width="1.6vw" height="1.6vw" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2L2 7l10 5 10-5-10-5z" />
                <path d="M2 17l10 5 10-5" />
                <path d="M2 12l10 5 10-5" />
              </svg>
            </div>
            <h3 style={{ color: '#F1F5F9', fontSize: '1.6vw', fontWeight: 600, margin: '0 0 0.5vh 0' }}>Evaluator 분석</h3>
            <p style={{ color: '#94A3B8', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", margin: 0 }}>GPT-4o-mini 기반 평가</p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center' }}>
            <svg width="3vw" height="2vw" viewBox="0 0 48 24" fill="none">
              <path d="M4 12h40" stroke="#10B981" strokeWidth="1.5" strokeDasharray="4 3" />
              <path d="M38 6l6 6-6 6" stroke="#10B981" strokeWidth="1.5" fill="none" />
            </svg>
          </div>

          <div style={{ flex: 1, padding: '2.5vh 1.5vw', borderRadius: '0.8vw', background: 'rgba(16, 185, 129, 0.06)', border: '1px solid rgba(16, 185, 129, 0.12)', textAlign: 'center' }}>
            <div style={{ width: '3vw', height: '3vw', borderRadius: '50%', background: 'rgba(16, 185, 129, 0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5vh' }}>
              <svg width="1.6vw" height="1.6vw" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
            </div>
            <h3 style={{ color: '#F1F5F9', fontSize: '1.6vw', fontWeight: 600, margin: '0 0 0.5vh 0' }}>결과 + 저장</h3>
            <p style={{ color: '#94A3B8', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", margin: 0 }}>점수, 인사이트, Lessons</p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '2vw' }}>
          <div style={{ flex: 1, padding: '2.5vh 2vw', borderRadius: '0.8vw', background: 'rgba(30, 41, 59, 0.5)', border: '1px solid rgba(148, 163, 184, 0.06)' }}>
            <h4 style={{ color: '#F59E0B', fontSize: '1.6vw', fontWeight: 600, margin: '0 0 1.5vh 0' }}>평가 항목</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2vh' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6vw' }}>
                <div style={{ width: '0.5vw', height: '0.5vw', borderRadius: '50%', background: '#F59E0B' }} />
                <span style={{ color: '#CBD5E1', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif" }}>응답 정확성 및 관련성</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6vw' }}>
                <div style={{ width: '0.5vw', height: '0.5vw', borderRadius: '50%', background: '#F59E0B' }} />
                <span style={{ color: '#CBD5E1', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif" }}>대화 자연스러움</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6vw' }}>
                <div style={{ width: '0.5vw', height: '0.5vw', borderRadius: '50%', background: '#F59E0B' }} />
                <span style={{ color: '#CBD5E1', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif" }}>문제 해결 능력</span>
              </div>
            </div>
          </div>

          <div style={{ flex: 1, padding: '2.5vh 2vw', borderRadius: '0.8vw', background: 'rgba(30, 41, 59, 0.5)', border: '1px solid rgba(148, 163, 184, 0.06)' }}>
            <h4 style={{ color: '#10B981', fontSize: '1.6vw', fontWeight: 600, margin: '0 0 1.5vh 0' }}>출력 결과물</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2vh' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6vw' }}>
                <div style={{ width: '0.5vw', height: '0.5vw', borderRadius: '50%', background: '#10B981' }} />
                <span style={{ color: '#CBD5E1', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif" }}>종합 점수 (0-100)</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6vw' }}>
                <div style={{ width: '0.5vw', height: '0.5vw', borderRadius: '50%', background: '#10B981' }} />
                <span style={{ color: '#CBD5E1', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif" }}>강점 및 개선점 분석</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6vw' }}>
                <div style={{ width: '0.5vw', height: '0.5vw', borderRadius: '50%', background: '#10B981' }} />
                <span style={{ color: '#CBD5E1', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif" }}>차기 세션 반영 인사이트</span>
              </div>
            </div>
          </div>

          <div style={{ flex: 1, padding: '2.5vh 2vw', borderRadius: '0.8vw', background: 'rgba(30, 41, 59, 0.5)', border: '1px solid rgba(148, 163, 184, 0.06)' }}>
            <h4 style={{ color: '#A78BFA', fontSize: '1.6vw', fontWeight: 600, margin: '0 0 1.5vh 0' }}>피드백 루프</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2vh' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6vw' }}>
                <div style={{ width: '0.5vw', height: '0.5vw', borderRadius: '50%', background: '#A78BFA' }} />
                <span style={{ color: '#CBD5E1', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif" }}>JSONL에 Lessons 자동 저장</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6vw' }}>
                <div style={{ width: '0.5vw', height: '0.5vw', borderRadius: '50%', background: '#A78BFA' }} />
                <span style={{ color: '#CBD5E1', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif" }}>다음 대화에 인사이트 주입</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6vw' }}>
                <div style={{ width: '0.5vw', height: '0.5vw', borderRadius: '50%', background: '#A78BFA' }} />
                <span style={{ color: '#CBD5E1', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif" }}>지속적 품질 개선 사이클</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="absolute" style={{ bottom: '5vh', left: '6vw' }}>
        <div style={{ width: '40vw', height: '1px', background: 'linear-gradient(90deg, rgba(245, 158, 11, 0.3), transparent)' }} />
      </div>
    </div>
  );
}
