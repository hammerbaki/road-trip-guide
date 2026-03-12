export default function Slide7() {
  return (
    <div className="w-screen h-screen overflow-hidden relative" style={{ background: 'linear-gradient(180deg, #0A0E17 0%, #0F172A 100%)', fontFamily: "'Space Grotesk', sans-serif" }}>
      <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 60% 70%, rgba(16, 185, 129, 0.06) 0%, transparent 50%)' }} />

      <div className="absolute" style={{ top: '6vh', left: '6vw', right: '6vw', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6vw', marginBottom: '1vh' }}>
            <div style={{ width: '2.5vw', height: '2px', background: '#10B981' }} />
            <span style={{ color: '#10B981', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", fontWeight: 500, letterSpacing: '0.15em', textTransform: 'uppercase' }}>RAG Architecture</span>
          </div>
          <h2 style={{ color: '#F1F5F9', fontSize: '3.5vw', fontWeight: 700, letterSpacing: '-0.02em', margin: 0 }}>RAG 검색 구조</h2>
        </div>
        <span style={{ color: '#475569', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif" }}>07 / 10</span>
      </div>

      <div className="absolute" style={{ top: '22vh', left: '6vw', right: '6vw' }}>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1vw' }}>

          <div style={{ width: '17vw', padding: '3vh 1.5vw', borderRadius: '0.8vw', background: 'rgba(56, 189, 248, 0.06)', border: '1px solid rgba(56, 189, 248, 0.12)', textAlign: 'center' }}>
            <svg width="3vw" height="3vw" viewBox="0 0 24 24" fill="none" stroke="#38BDF8" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ margin: '0 auto 1.5vh' }}>
              <circle cx="11" cy="11" r="8" />
              <path d="M21 21l-4.35-4.35" />
            </svg>
            <h3 style={{ color: '#F1F5F9', fontSize: '1.5vw', fontWeight: 600, margin: '0 0 0.8vh 0' }}>쿼리 입력</h3>
            <p style={{ color: '#64748B', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", margin: 0, lineHeight: 1.4 }}>사용자 질문을 TF-IDF 벡터로 변환</p>
          </div>

          <svg width="3vw" height="2vw" viewBox="0 0 48 24" fill="none">
            <path d="M4 12h40" stroke="#38BDF8" strokeWidth="1.5" strokeDasharray="4 3" />
            <path d="M38 6l6 6-6 6" stroke="#38BDF8" strokeWidth="1.5" fill="none" />
          </svg>

          <div style={{ width: '17vw', padding: '3vh 1.5vw', borderRadius: '0.8vw', background: 'rgba(16, 185, 129, 0.06)', border: '1px solid rgba(16, 185, 129, 0.12)', textAlign: 'center' }}>
            <svg width="3vw" height="3vw" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ margin: '0 auto 1.5vh' }}>
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
            </svg>
            <h3 style={{ color: '#F1F5F9', fontSize: '1.5vw', fontWeight: 600, margin: '0 0 0.8vh 0' }}>지식 베이스 검색</h3>
            <p style={{ color: '#64748B', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", margin: 0, lineHeight: 1.4 }}>코사인 유사도로 관련 문서 탐색</p>
          </div>

          <svg width="3vw" height="2vw" viewBox="0 0 48 24" fill="none">
            <path d="M4 12h40" stroke="#10B981" strokeWidth="1.5" strokeDasharray="4 3" />
            <path d="M38 6l6 6-6 6" stroke="#10B981" strokeWidth="1.5" fill="none" />
          </svg>

          <div style={{ width: '17vw', padding: '3vh 1.5vw', borderRadius: '0.8vw', background: 'rgba(245, 158, 11, 0.06)', border: '1px solid rgba(245, 158, 11, 0.12)', textAlign: 'center' }}>
            <svg width="3vw" height="3vw" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ margin: '0 auto 1.5vh' }}>
              <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
              <path d="M14 2v6h6" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
            </svg>
            <h3 style={{ color: '#F1F5F9', fontSize: '1.5vw', fontWeight: 600, margin: '0 0 0.8vh 0' }}>컨텍스트 추출</h3>
            <p style={{ color: '#64748B', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", margin: 0, lineHeight: 1.4 }}>상위 N개 관련 문서 청크 선택</p>
          </div>

          <svg width="3vw" height="2vw" viewBox="0 0 48 24" fill="none">
            <path d="M4 12h40" stroke="#F59E0B" strokeWidth="1.5" strokeDasharray="4 3" />
            <path d="M38 6l6 6-6 6" stroke="#F59E0B" strokeWidth="1.5" fill="none" />
          </svg>

          <div style={{ width: '17vw', padding: '3vh 1.5vw', borderRadius: '0.8vw', background: 'rgba(167, 139, 250, 0.06)', border: '1px solid rgba(167, 139, 250, 0.12)', textAlign: 'center' }}>
            <svg width="3vw" height="3vw" viewBox="0 0 24 24" fill="none" stroke="#A78BFA" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ margin: '0 auto 1.5vh' }}>
              <polyline points="4 17 10 11 4 5" />
              <line x1="12" y1="19" x2="20" y2="19" />
            </svg>
            <h3 style={{ color: '#F1F5F9', fontSize: '1.5vw', fontWeight: 600, margin: '0 0 0.8vh 0' }}>프롬프트 주입</h3>
            <p style={{ color: '#64748B', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", margin: 0, lineHeight: 1.4 }}>LLM 프롬프트에 컨텍스트 삽입</p>
          </div>
        </div>

        <div style={{ marginTop: '5vh', display: 'flex', gap: '2vw' }}>

          <div style={{ flex: 1, padding: '2.5vh 2vw', borderRadius: '0.8vw', background: 'rgba(30, 41, 59, 0.5)', border: '1px solid rgba(148, 163, 184, 0.06)' }}>
            <h4 style={{ color: '#38BDF8', fontSize: '1.5vw', fontWeight: 600, margin: '0 0 1.5vh 0' }}>TF-IDF 벡터화</h4>
            <p style={{ color: '#94A3B8', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", margin: 0, lineHeight: 1.5 }}>Term Frequency-Inverse Document Frequency 알고리즘으로 문서를 수치 벡터로 변환</p>
          </div>

          <div style={{ flex: 1, padding: '2.5vh 2vw', borderRadius: '0.8vw', background: 'rgba(30, 41, 59, 0.5)', border: '1px solid rgba(148, 163, 184, 0.06)' }}>
            <h4 style={{ color: '#10B981', fontSize: '1.5vw', fontWeight: 600, margin: '0 0 1.5vh 0' }}>코사인 유사도</h4>
            <p style={{ color: '#94A3B8', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", margin: 0, lineHeight: 1.5 }}>쿼리 벡터와 문서 벡터 간 각도를 측정하여 의미적 유사성 점수 산출</p>
          </div>

          <div style={{ flex: 1, padding: '2.5vh 2vw', borderRadius: '0.8vw', background: 'rgba(30, 41, 59, 0.5)', border: '1px solid rgba(148, 163, 184, 0.06)' }}>
            <h4 style={{ color: '#F59E0B', fontSize: '1.5vw', fontWeight: 600, margin: '0 0 1.5vh 0' }}>컨텍스트 윈도우</h4>
            <p style={{ color: '#94A3B8', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", margin: 0, lineHeight: 1.5 }}>토큰 제한 내에서 최대한 많은 관련 정보를 LLM에 전달하는 최적화</p>
          </div>
        </div>
      </div>

      <div className="absolute" style={{ bottom: '5vh', left: '6vw' }}>
        <div style={{ width: '40vw', height: '1px', background: 'linear-gradient(90deg, rgba(16, 185, 129, 0.3), transparent)' }} />
      </div>
    </div>
  );
}
