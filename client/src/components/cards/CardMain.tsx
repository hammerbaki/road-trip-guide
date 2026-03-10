import type { CardProps } from "@/components/dynamic-viewer";

const highlights = [
  { icon: "🌐", title: "글로벌 AI 경쟁 구도 분석", desc: "미·중·EU 기술 패권 전략과 산업별 AI 전환 인사이트" },
  { icon: "🤖", title: "맞춤형 AI 에이전트 설계", desc: "실무에 즉시 적용 가능한 AI 에이전트 직접 구축 실습" },
  { icon: "🏭", title: "항저우 6소룡 현장 워크숍", desc: "중국 AI 최전선 기업 방문 및 글로벌 리더와의 교류" },
  { icon: "🤝", title: "정·재계 최고위 네트워크", desc: "환경재단·매일경제 후원 최고위 과정 동문 네트워크" },
];

export default function CardMain({ isChatOpen }: CardProps) {
  return (
    <div className="w-full h-full flex-1 rounded-lg overflow-hidden overflow-y-auto">
      <div
        className="transition-[padding] duration-[1200ms] ease-[cubic-bezier(0.22,0.61,0.36,1)] min-h-full flex flex-col"
        style={{ paddingRight: isChatOpen ? 420 : 0 }}
      >
        <div
          className="relative flex flex-col items-center justify-center text-center overflow-hidden"
          style={{
            minHeight: 420,
            background: "linear-gradient(165deg,#0a1628 0%,#122a46 30%,#1a4a3a 60%,#2d8c4e 100%)",
            padding: "48px 32px",
          }}
        >
          <div
            className="absolute rounded-full pointer-events-none"
            style={{ top: -60, right: -60, width: 260, height: 260, border: "1px solid rgba(255,255,255,.04)" }}
          />
          <div
            className="absolute rounded-full pointer-events-none"
            style={{ bottom: -40, left: -40, width: 200, height: 200, border: "1px solid rgba(255,255,255,.03)" }}
          />

          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              opacity: 0.04,
              backgroundImage: [
                "radial-gradient(circle at 20% 30%,#fff 1px,transparent 1px)",
                "radial-gradient(circle at 60% 70%,#fff 1px,transparent 1px)",
                "radial-gradient(circle at 80% 20%,#fff 1px,transparent 1px)",
                "radial-gradient(circle at 40% 80%,#fff 1px,transparent 1px)",
              ].join(","),
              backgroundSize: "100px 100px",
            }}
          />

          <div className="relative z-10 flex items-center gap-3 mb-6">
            <span
              className="text-xs font-semibold tracking-wider rounded-md"
              style={{ background: "rgba(255,255,255,.1)", border: "1px solid rgba(255,255,255,.15)", padding: "5px 16px", color: "rgba(255,255,255,.85)" }}
            >
              환경재단
            </span>
            <span style={{ color: "rgba(255,255,255,.3)", fontSize: 14 }}>×</span>
            <span
              className="text-xs font-semibold tracking-wider rounded-md"
              style={{ background: "rgba(255,255,255,.1)", border: "1px solid rgba(255,255,255,.15)", padding: "5px 16px", color: "rgba(255,255,255,.85)" }}
            >
              매일경제
            </span>
          </div>

          <div className="relative z-10 mb-3" style={{ fontSize: 13, color: "rgba(255,255,255,.5)", letterSpacing: 3 }}>
            EXECUTIVE PROGRAM 2026
          </div>

          <div className="relative z-10 mb-5">
            <div className="text-xs font-bold mb-1.5" style={{ color: "#7ec89a", letterSpacing: 2 }}>
              THE 1ST COHORT
            </div>
            <div className="text-3xl font-black text-white leading-tight" style={{ letterSpacing: -0.5 }}>
              <span style={{ color: "#7ec89a" }}>AI</span> 리더십 과정
            </div>
          </div>

          <div className="relative z-10 max-w-[420px] mx-auto mb-7">
            <div className="text-sm font-light leading-relaxed" style={{ color: "rgba(255,255,255,.7)" }}>
              AI 혁신 리더십 구축과
              <br />
              지속가능한 대한민국을 위한 여정
            </div>
          </div>

          <div
            className="relative z-10 mx-auto mb-6"
            style={{ width: 40, height: 2, background: "linear-gradient(90deg,transparent,#7ec89a,transparent)" }}
          />

          <div className="relative z-10 flex flex-wrap justify-center gap-2">
            {[
              { icon: "📅", text: "2026.2.26 ~ 5.7" },
              { icon: "📍", text: "반얀트리 호텔 서울" },
              { icon: "🕕", text: "매주 목요일 오후 6~9시" },
              { icon: "🎓", text: "10주 과정 + 항저우 워크숍" },
            ].map((p) => (
              <div
                key={p.text}
                className="inline-flex items-center gap-1.5 rounded-full"
                style={{
                  background: "rgba(255,255,255,.08)",
                  border: "1px solid rgba(255,255,255,.1)",
                  padding: "6px 14px",
                  fontSize: 11,
                  color: "rgba(255,255,255,.75)",
                }}
              >
                <span style={{ fontSize: 13 }}>{p.icon}</span>
                {p.text}
              </div>
            ))}
          </div>
        </div>

        <div
          className="flex-1 relative overflow-hidden"
          style={{
            background: "linear-gradient(180deg,#0e1f35 0%,#122a3e 40%,#163a38 100%)",
            padding: "36px 32px 28px",
          }}
        >
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              opacity: 0.03,
              backgroundImage: "radial-gradient(circle at 50% 50%, #fff 1px, transparent 1px)",
              backgroundSize: "60px 60px",
            }}
          />

          <div className="relative z-10 text-center mb-6">
            <div className="text-[10px] font-semibold tracking-[3px] uppercase mb-1.5" style={{ color: "rgba(126,200,154,.6)" }}>
              KEY HIGHLIGHTS
            </div>
            <div className="text-sm font-medium" style={{ color: "rgba(255,255,255,.55)" }}>
              과정 핵심 하이라이트
            </div>
          </div>

          <div className="relative z-10 grid grid-cols-2 gap-3 max-w-[640px] mx-auto">
            {highlights.map((h) => (
              <div
                key={h.title}
                className="group rounded-xl p-4 transition-all duration-300 hover:scale-[1.02]"
                style={{
                  background: "rgba(255,255,255,.05)",
                  backdropFilter: "blur(12px)",
                  WebkitBackdropFilter: "blur(12px)",
                  border: "1px solid rgba(255,255,255,.08)",
                  boxShadow: "0 4px 24px rgba(0,0,0,.15)",
                }}
              >
                <div className="flex items-start gap-3">
                  <div
                    className="shrink-0 w-9 h-9 rounded-lg flex items-center justify-center text-base"
                    style={{
                      background: "rgba(126,200,154,.12)",
                      border: "1px solid rgba(126,200,154,.18)",
                    }}
                  >
                    {h.icon}
                  </div>
                  <div className="min-w-0">
                    <div className="text-[13px] font-semibold leading-snug mb-1" style={{ color: "rgba(255,255,255,.9)" }}>
                      {h.title}
                    </div>
                    <div className="text-[11px] leading-relaxed" style={{ color: "rgba(255,255,255,.45)" }}>
                      {h.desc}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white flex items-center justify-between px-6 py-4 max-sm:flex-col max-sm:gap-1.5 max-sm:px-4 max-sm:py-3">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full animate-pulse" style={{ background: "#2d8c4e" }} />
            <span className="text-xs text-gray-400">
              <strong style={{ color: "#2d8c4e" }}>제1기 과정 진행 중</strong> · AI 안내 도우미가 대기하고 있습니다
            </span>
          </div>
          <span className="text-[10px] text-gray-400">환경재단 × 매일경제 공동기획</span>
        </div>
      </div>
    </div>
  );
}
