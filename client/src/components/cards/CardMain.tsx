import type { CardProps } from "@/components/dynamic-viewer";
import heroBg from "@assets/image_1773104071613.png";
import { Users, Bot, Globe, GraduationCap } from "lucide-react";

const highlights = [
  { icon: Users, title: "최고위급 네트워킹", desc: "정·재계 리더 동문 네트워크" },
  { icon: Bot, title: "맞춤형 AI 에이전트 설계", desc: "실무 즉시 적용 AI 구축 실습" },
  { icon: Globe, title: "항저우 현장 워크숍", desc: "중국 AI 6소룡 기업 현장 방문" },
  { icon: GraduationCap, title: "국내 최고 강사진", desc: "각 분야 최정상급 교수진 강의" },
];

export default function CardMain({ isChatOpen }: CardProps) {
  return (
    <div
      className="relative w-full h-full flex-1 rounded-lg overflow-hidden overflow-y-auto"
      style={{ isolation: "isolate" }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 0,
          backgroundImage: `url(${heroBg})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0.55) 40%, rgba(0,0,0,0.72) 100%)",
          }}
        />
      </div>

      <div
        style={{
          position: "relative",
          zIndex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: "100%",
          minHeight: "100%",
          paddingRight: isChatOpen ? 450 : 40,
          paddingLeft: 40,
          transition: "padding-right 1.2s cubic-bezier(0.16, 1, 0.3, 1)",
        }}
      >
        <div className="flex flex-col items-center justify-center flex-1 text-center py-16">
          <div className="flex items-center gap-3 mb-8">
            <span
              className="text-xs font-semibold tracking-wider rounded-md"
              style={{ background: "rgba(255,255,255,.12)", border: "1px solid rgba(255,255,255,.2)", padding: "6px 18px", color: "rgba(255,255,255,.9)" }}
            >
              환경재단
            </span>
            <span style={{ color: "rgba(255,255,255,.35)", fontSize: 14 }}>×</span>
            <span
              className="text-xs font-semibold tracking-wider rounded-md"
              style={{ background: "rgba(255,255,255,.12)", border: "1px solid rgba(255,255,255,.2)", padding: "6px 18px", color: "rgba(255,255,255,.9)" }}
            >
              매일경제
            </span>
          </div>

          <div className="mb-4" style={{ fontSize: 13, color: "rgba(255,255,255,.5)", letterSpacing: 4 }}>
            EXECUTIVE PROGRAM 2026
          </div>

          <div className="mb-3">
            <div className="text-xs font-bold mb-2" style={{ color: "#7ec89a", letterSpacing: 3 }}>
              THE 1ST COHORT
            </div>
            <div className="text-4xl sm:text-5xl font-black text-white leading-tight" style={{ letterSpacing: -0.5 }}>
              <span style={{ color: "#7ec89a" }}>AI</span> 리더십 과정
            </div>
          </div>

          <div
            className="mx-auto my-6"
            style={{ width: 48, height: 2, background: "linear-gradient(90deg,transparent,#7ec89a,transparent)" }}
          />

          <div className="max-w-[480px] mx-auto mb-8">
            <div className="text-base sm:text-lg font-light leading-relaxed" style={{ color: "rgba(255,255,255,.75)" }}>
              AI 혁신 리더십 구축과
              <br />
              지속가능한 대한민국을 위한 여정
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-2.5">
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
                  background: "rgba(255,255,255,.1)",
                  border: "1px solid rgba(255,255,255,.15)",
                  padding: "7px 16px",
                  fontSize: 12,
                  color: "rgba(255,255,255,.8)",
                }}
              >
                <span style={{ fontSize: 14 }}>{p.icon}</span>
                {p.text}
              </div>
            ))}
          </div>
        </div>

        <div className="pb-6 sm:pb-8">
          <div
            className="rounded-2xl px-6 py-5 sm:px-8 sm:py-6"
            style={{
              background: "rgba(255,255,255,.08)",
              backdropFilter: "blur(20px)",
              WebkitBackdropFilter: "blur(20px)",
              border: "1px solid rgba(255,255,255,.15)",
              boxShadow: "0 8px 32px rgba(0,0,0,.25)",
            }}
          >
            <div className="flex items-center justify-center gap-1.5 mb-4">
              <div className="text-[10px] font-semibold tracking-[3px] uppercase" style={{ color: "rgba(126,200,154,.7)" }}>
                KEY HIGHLIGHTS
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
              {highlights.map((h) => (
                <div
                  key={h.title}
                  className="flex flex-col items-center text-center gap-2.5 rounded-xl py-4 px-3 transition-all duration-300 hover:scale-[1.03]"
                  style={{
                    background: "rgba(255,255,255,.06)",
                    border: "1px solid rgba(255,255,255,.1)",
                  }}
                >
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{
                      background: "rgba(126,200,154,.15)",
                      border: "1px solid rgba(126,200,154,.25)",
                    }}
                  >
                    <h.icon className="w-5 h-5" style={{ color: "#7ec89a" }} />
                  </div>
                  <div>
                    <div className="text-[13px] font-semibold leading-snug mb-0.5" style={{ color: "rgba(255,255,255,.92)" }}>
                      {h.title}
                    </div>
                    <div className="text-[11px] leading-relaxed" style={{ color: "rgba(255,255,255,.5)" }}>
                      {h.desc}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between mt-4 px-2 max-sm:flex-col max-sm:gap-1">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full animate-pulse" style={{ background: "#7ec89a" }} />
              <span className="text-xs" style={{ color: "rgba(255,255,255,.5)" }}>
                <strong style={{ color: "#7ec89a" }}>제1기 과정 진행 중</strong> · AI 안내 도우미가 대기하고 있습니다
              </span>
            </div>
            <span className="text-[10px]" style={{ color: "rgba(255,255,255,.35)" }}>환경재단 × 매일경제 공동기획</span>
          </div>
        </div>
      </div>
    </div>
  );
}
