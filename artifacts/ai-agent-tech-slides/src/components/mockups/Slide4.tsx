export default function Slide4() {
  return (
    <div className="w-screen h-screen overflow-hidden relative" style={{ background: 'linear-gradient(180deg, #0A0E17 0%, #0F172A 100%)', fontFamily: "'Space Grotesk', sans-serif" }}>
      <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 50% 60%, rgba(56, 189, 248, 0.05) 0%, transparent 60%)' }} />

      <div className="absolute" style={{ top: '6vh', left: '6vw', right: '6vw', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6vw', marginBottom: '1vh' }}>
            <div style={{ width: '2.5vw', height: '2px', background: '#38BDF8' }} />
            <span style={{ color: '#38BDF8', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", fontWeight: 500, letterSpacing: '0.15em', textTransform: 'uppercase' }}>LLM Pipeline</span>
          </div>
          <h2 style={{ color: '#F1F5F9', fontSize: '3.5vw', fontWeight: 700, letterSpacing: '-0.02em', margin: 0 }}>LLM 처리 파이프라인</h2>
        </div>
        <span style={{ color: '#475569', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif" }}>04 / 10</span>
      </div>

      <div className="absolute" style={{ top: '24vh', left: '6vw', right: '6vw' }}>
        <div style={{ display: 'flex', alignItems: 'stretch', gap: '1.2vw', justifyContent: 'center' }}>

          <div style={{ width: '16vw', padding: '2.5vh 1.5vw', borderRadius: '0.8vw', background: 'rgba(56, 189, 248, 0.06)', border: '1px solid rgba(56, 189, 248, 0.15)', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
            <div style={{ width: '3.5vw', height: '3.5vw', borderRadius: '50%', background: 'rgba(56, 189, 248, 0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5vh' }}>
              <span style={{ color: '#38BDF8', fontSize: '1.6vw', fontWeight: 700 }}>1</span>
            </div>
            <h3 style={{ color: '#F1F5F9', fontSize: '1.5vw', fontWeight: 600, margin: '0 0 1vh 0' }}>사용자 입력</h3>
            <p style={{ color: '#94A3B8', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", margin: 0, lineHeight: 1.5 }}>텍스트 또는 STT 변환된 음성 입력 수신</p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center' }}>
            <svg width="2.5vw" height="1.5vw" viewBox="0 0 40 20" fill="none">
              <path d="M2 10h36" stroke="#38BDF8" strokeWidth="1.5" strokeDasharray="4 3" />
              <path d="M32 4l6 6-6 6" stroke="#38BDF8" strokeWidth="1.5" fill="none" />
            </svg>
          </div>

          <div style={{ width: '16vw', padding: '2.5vh 1.5vw', borderRadius: '0.8vw', background: 'rgba(16, 185, 129, 0.06)', border: '1px solid rgba(16, 185, 129, 0.15)', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
            <div style={{ width: '3.5vw', height: '3.5vw', borderRadius: '50%', background: 'rgba(16, 185, 129, 0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5vh' }}>
              <span style={{ color: '#10B981', fontSize: '1.6vw', fontWeight: 700 }}>2</span>
            </div>
            <h3 style={{ color: '#F1F5F9', fontSize: '1.5vw', fontWeight: 600, margin: '0 0 1vh 0' }}>RAG 검색</h3>
            <p style={{ color: '#94A3B8', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", margin: 0, lineHeight: 1.5 }}>TF-IDF 벡터 검색으로 관련 컨텍스트 추출</p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center' }}>
            <svg width="2.5vw" height="1.5vw" viewBox="0 0 40 20" fill="none">
              <path d="M2 10h36" stroke="#10B981" strokeWidth="1.5" strokeDasharray="4 3" />
              <path d="M32 4l6 6-6 6" stroke="#10B981" strokeWidth="1.5" fill="none" />
            </svg>
          </div>

          <div style={{ width: '16vw', padding: '2.5vh 1.5vw', borderRadius: '0.8vw', background: 'rgba(245, 158, 11, 0.06)', border: '1px solid rgba(245, 158, 11, 0.15)', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
            <div style={{ width: '3.5vw', height: '3.5vw', borderRadius: '50%', background: 'rgba(245, 158, 11, 0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5vh' }}>
              <span style={{ color: '#F59E0B', fontSize: '1.6vw', fontWeight: 700 }}>3</span>
            </div>
            <h3 style={{ color: '#F1F5F9', fontSize: '1.5vw', fontWeight: 600, margin: '0 0 1vh 0' }}>프롬프트 구성</h3>
            <p style={{ color: '#94A3B8', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", margin: 0, lineHeight: 1.5 }}>시스템 프롬프트 + RAG 컨텍스트 + 대화 히스토리 조합</p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center' }}>
            <svg width="2.5vw" height="1.5vw" viewBox="0 0 40 20" fill="none">
              <path d="M2 10h36" stroke="#F59E0B" strokeWidth="1.5" strokeDasharray="4 3" />
              <path d="M32 4l6 6-6 6" stroke="#F59E0B" strokeWidth="1.5" fill="none" />
            </svg>
          </div>

          <div style={{ width: '16vw', padding: '2.5vh 1.5vw', borderRadius: '0.8vw', background: 'rgba(167, 139, 250, 0.06)', border: '1px solid rgba(167, 139, 250, 0.15)', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
            <div style={{ width: '3.5vw', height: '3.5vw', borderRadius: '50%', background: 'rgba(167, 139, 250, 0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5vh' }}>
              <span style={{ color: '#A78BFA', fontSize: '1.6vw', fontWeight: 700 }}>4</span>
            </div>
            <h3 style={{ color: '#F1F5F9', fontSize: '1.5vw', fontWeight: 600, margin: '0 0 1vh 0' }}>GPT-4o-mini</h3>
            <p style={{ color: '#94A3B8', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", margin: 0, lineHeight: 1.5 }}>LLM이 최종 응답 텍스트 생성</p>
          </div>
        </div>

        <div style={{ marginTop: '5vh', padding: '3vh 3vw', borderRadius: '0.8vw', background: 'rgba(30, 41, 59, 0.6)', border: '1px solid rgba(148, 163, 184, 0.08)' }}>
          <h3 style={{ color: '#CBD5E1', fontSize: '1.5vw', fontWeight: 600, margin: '0 0 2vh 0' }}>프롬프트 구성 요소</h3>
          <div style={{ display: 'flex', gap: '3vw' }}>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5vw', marginBottom: '1vh' }}>
                <div style={{ width: '0.5vw', height: '0.5vw', borderRadius: '50%', background: '#38BDF8' }} />
                <span style={{ color: '#F1F5F9', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", fontWeight: 500 }}>System Prompt</span>
              </div>
              <p style={{ color: '#64748B', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", margin: 0, lineHeight: 1.5 }}>역할 정의, 응답 규칙, 어조 지침</p>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5vw', marginBottom: '1vh' }}>
                <div style={{ width: '0.5vw', height: '0.5vw', borderRadius: '50%', background: '#10B981' }} />
                <span style={{ color: '#F1F5F9', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", fontWeight: 500 }}>RAG Context</span>
              </div>
              <p style={{ color: '#64748B', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", margin: 0, lineHeight: 1.5 }}>검색된 관련 지식 베이스 문서</p>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5vw', marginBottom: '1vh' }}>
                <div style={{ width: '0.5vw', height: '0.5vw', borderRadius: '50%', background: '#F59E0B' }} />
                <span style={{ color: '#F1F5F9', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", fontWeight: 500 }}>Conversation History</span>
              </div>
              <p style={{ color: '#64748B', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", margin: 0, lineHeight: 1.5 }}>이전 대화 맥락 유지를 위한 메시지 배열</p>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5vw', marginBottom: '1vh' }}>
                <div style={{ width: '0.5vw', height: '0.5vw', borderRadius: '50%', background: '#A78BFA' }} />
                <span style={{ color: '#F1F5F9', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", fontWeight: 500 }}>Lessons Learned</span>
              </div>
              <p style={{ color: '#64748B', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", margin: 0, lineHeight: 1.5 }}>이전 평가에서 추출한 개선 인사이트</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
