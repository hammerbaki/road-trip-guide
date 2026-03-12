export default function Slide5() {
  return (
    <div className="w-screen h-screen overflow-hidden relative" style={{ background: 'linear-gradient(180deg, #0A0E17 0%, #0F172A 100%)', fontFamily: "'Space Grotesk', sans-serif" }}>
      <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 80% 40%, rgba(245, 158, 11, 0.05) 0%, transparent 50%)' }} />

      <div className="absolute" style={{ top: '6vh', left: '6vw', right: '6vw', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6vw', marginBottom: '1vh' }}>
            <div style={{ width: '2.5vw', height: '2px', background: '#F59E0B' }} />
            <span style={{ color: '#F59E0B', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", fontWeight: 500, letterSpacing: '0.15em', textTransform: 'uppercase' }}>Voice Processing</span>
          </div>
          <h2 style={{ color: '#F1F5F9', fontSize: '3.5vw', fontWeight: 700, letterSpacing: '-0.02em', margin: 0 }}>음성 처리 (STT / TTS)</h2>
        </div>
        <span style={{ color: '#475569', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif" }}>05 / 10</span>
      </div>

      <div className="absolute" style={{ top: '22vh', left: '6vw', right: '6vw', display: 'flex', gap: '4vw' }}>

        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1vw', marginBottom: '3vh' }}>
            <div style={{ width: '4vw', height: '4vw', borderRadius: '50%', background: 'rgba(56, 189, 248, 0.1)', border: '1px solid rgba(56, 189, 248, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="2vw" height="2vw" viewBox="0 0 24 24" fill="none" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
                <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                <line x1="12" y1="19" x2="12" y2="23" />
                <line x1="8" y1="23" x2="16" y2="23" />
              </svg>
            </div>
            <div>
              <h3 style={{ color: '#38BDF8', fontSize: '2.2vw', fontWeight: 700, margin: 0 }}>STT</h3>
              <p style={{ color: '#64748B', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", margin: 0 }}>Speech-to-Text</p>
            </div>
          </div>

          <div style={{ padding: '2.5vh 2vw', borderRadius: '0.8vw', background: 'rgba(56, 189, 248, 0.04)', border: '1px solid rgba(56, 189, 248, 0.1)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.8vw', marginBottom: '2vh' }}>
              <span style={{ padding: '0.4vh 0.8vw', borderRadius: '0.3vw', background: 'rgba(56, 189, 248, 0.1)', color: '#38BDF8', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", fontWeight: 500 }}>OpenAI Whisper</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5vh' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1vw' }}>
                <div style={{ width: '0.4vw', height: '3vh', borderRadius: '0.2vw', background: '#38BDF8' }} />
                <div>
                  <p style={{ color: '#F1F5F9', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", margin: 0 }}>음성 녹음 (WebM/WAV)</p>
                  <p style={{ color: '#64748B', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", margin: '0.3vh 0 0 0' }}>브라우저 MediaRecorder API</p>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1vw' }}>
                <div style={{ width: '0.4vw', height: '3vh', borderRadius: '0.2vw', background: '#38BDF8', opacity: 0.7 }} />
                <div>
                  <p style={{ color: '#F1F5F9', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", margin: 0 }}>서버 전송 (Multer)</p>
                  <p style={{ color: '#64748B', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", margin: '0.3vh 0 0 0' }}>최대 25MB, 한국어 모드</p>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1vw' }}>
                <div style={{ width: '0.4vw', height: '3vh', borderRadius: '0.2vw', background: '#38BDF8', opacity: 0.5 }} />
                <div>
                  <p style={{ color: '#F1F5F9', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", margin: 0 }}>텍스트 변환 결과 반환</p>
                  <p style={{ color: '#64748B', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", margin: '0.3vh 0 0 0' }}>gpt-4o-mini-transcribe (Whisper 폴백)</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div style={{ width: '1px', background: 'linear-gradient(180deg, transparent, rgba(148, 163, 184, 0.15), transparent)', alignSelf: 'stretch' }} />

        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1vw', marginBottom: '3vh' }}>
            <div style={{ width: '4vw', height: '4vw', borderRadius: '50%', background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="2vw" height="2vw" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
              </svg>
            </div>
            <div>
              <h3 style={{ color: '#10B981', fontSize: '2.2vw', fontWeight: 700, margin: 0 }}>TTS</h3>
              <p style={{ color: '#64748B', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", margin: 0 }}>Text-to-Speech</p>
            </div>
          </div>

          <div style={{ padding: '2.5vh 2vw', borderRadius: '0.8vw', background: 'rgba(16, 185, 129, 0.04)', border: '1px solid rgba(16, 185, 129, 0.1)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.8vw', marginBottom: '2vh' }}>
              <span style={{ padding: '0.4vh 0.8vw', borderRadius: '0.3vw', background: 'rgba(16, 185, 129, 0.1)', color: '#10B981', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", fontWeight: 500 }}>ElevenLabs API</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5vh' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1vw' }}>
                <div style={{ width: '0.4vw', height: '3vh', borderRadius: '0.2vw', background: '#10B981' }} />
                <div>
                  <p style={{ color: '#F1F5F9', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", margin: 0 }}>마크다운 정제</p>
                  <p style={{ color: '#64748B', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", margin: '0.3vh 0 0 0' }}>볼드/이탤릭/코드 태그 제거</p>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1vw' }}>
                <div style={{ width: '0.4vw', height: '3vh', borderRadius: '0.2vw', background: '#10B981', opacity: 0.7 }} />
                <div>
                  <p style={{ color: '#F1F5F9', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", margin: 0 }}>역할별 음성 선택</p>
                  <p style={{ color: '#64748B', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", margin: '0.3vh 0 0 0' }}>Atlas / Client 역할별 Voice ID</p>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1vw' }}>
                <div style={{ width: '0.4vw', height: '3vh', borderRadius: '0.2vw', background: '#10B981', opacity: 0.5 }} />
                <div>
                  <p style={{ color: '#F1F5F9', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", margin: 0 }}>스트리밍 재생</p>
                  <p style={{ color: '#64748B', fontSize: '1.5vw', fontFamily: "'Inter', sans-serif", margin: '0.3vh 0 0 0' }}>Chunked Transfer로 실시간 출력</p>
                </div>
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
