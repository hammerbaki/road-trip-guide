import type { CardProps } from "@/components/dynamic-viewer";
import heroBg from "@assets/image_1773104071613.png";
import { Users, Bot, Globe, GraduationCap } from "lucide-react";

const highlights = [
  { icon: Users, title: "최고위급 네트워킹", desc: "정·재계 리더 동문 네트워크" },
  { icon: Bot, title: "맞춤형 AI 에이전트 설계", desc: "실무 즉시 적용 AI 구축 실습" },
  { icon: Globe, title: "항저우 현장 워크숍", desc: "중국 AI 6소룡 기업 현장 방문" },
  { icon: GraduationCap, title: "국내 최고 강사진", desc: "각 분야 최정상급 교수진 강의" },
];

const ts = "0 2px 16px rgba(0,0,0,.9), 0 1px 6px rgba(0,0,0,.7)";
const tsBig = "0 4px 24px rgba(0,0,0,.9), 0 2px 10px rgba(0,0,0,.7)";

export default function CardMain({}: CardProps) {
  return (
    <div className="relative w-full h-full overflow-hidden overflow-y-auto" style={{ opacity: 1, backgroundColor: "#000" }}>

      <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 0, opacity: 1 }}>
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${heroBg})`, opacity: 1 }} />
        <div className="absolute inset-0" style={{ backgroundColor: "rgba(0,0,0,0.35)", opacity: 1 }} />
      </div>

      <div className="relative w-full min-h-full flex flex-col justify-between px-8" style={{ zIndex: 20, opacity: 1 }}>
        <div className="flex flex-col items-center justify-center flex-1 py-12 sm:py-16" style={{ opacity: 1 }}>
          <div
            className="flex flex-col items-center text-center rounded-3xl p-8 sm:p-12 max-w-2xl mx-auto shadow-2xl"
            style={{
              backgroundColor: "rgba(0,0,0,0.60)",
              backdropFilter: "blur(16px)",
              WebkitBackdropFilter: "blur(16px)",
              border: "1px solid rgba(255,255,255,0.10)",
              opacity: 1,
            }}
          >
            <div className="flex items-center gap-3 mb-6" style={{ opacity: 1 }}>
              <span className="text-xs font-semibold tracking-wider" style={{ color: "#ffffff", textShadow: ts, opacity: 1 }}>
                환경재단
              </span>
              <span style={{ color: "#ffffff", fontSize: 14, textShadow: ts, opacity: 1 }}>×</span>
              <span className="text-xs font-semibold tracking-wider" style={{ color: "#ffffff", textShadow: ts, opacity: 1 }}>
                매일경제
              </span>
            </div>

            <div className="mb-4" style={{ fontSize: 13, color: "#ffffff", letterSpacing: 4, textShadow: ts, opacity: 1 }}>
              EXECUTIVE PROGRAM 2026
            </div>

            <div className="mb-3" style={{ opacity: 1 }}>
              <div className="text-xs font-bold mb-2" style={{ color: "#7ec89a", letterSpacing: 3, textShadow: ts, opacity: 1 }}>
                THE 1ST COHORT
              </div>
              <div className="text-4xl sm:text-5xl font-black leading-tight" style={{ color: "#ffffff", letterSpacing: -0.5, textShadow: tsBig, opacity: 1 }}>
                <span style={{ color: "#7ec89a" }}>AI</span> 리더십 과정
              </div>
            </div>

            <div className="mx-auto my-5" style={{ width: 48, height: 2, background: "linear-gradient(90deg,transparent,#7ec89a,transparent)", opacity: 1 }} />

            <div className="max-w-[480px] mx-auto mb-6" style={{ opacity: 1 }}>
              <div className="text-base sm:text-lg font-light leading-relaxed" style={{ color: "#ffffff", textShadow: ts, opacity: 1 }}>
                AI 혁신 리더십 구축과
                <br />
                지속가능한 대한민국을 위한 여정
              </div>
            </div>

            <div className="flex flex-wrap justify-center gap-2.5" style={{ opacity: 1 }}>
              {[
                { icon: "📅", text: "2026.2.26 ~ 5.7" },
                { icon: "📍", text: "반얀트리 호텔 서울" },
                { icon: "🕕", text: "매주 목요일 오후 6~9시" },
                { icon: "🎓", text: "10주 과정 + 항저우 워크숍" },
              ].map((p) => (
                <span key={p.text} className="inline-flex items-center gap-1.5" style={{ fontSize: 12, color: "#ffffff", textShadow: ts, opacity: 1 }}>
                  <span style={{ fontSize: 14 }}>{p.icon}</span>
                  {p.text}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="pb-6 sm:pb-8" style={{ opacity: 1 }}>
          <div
            className="rounded-2xl px-6 py-5 sm:px-8 sm:py-6"
            style={{
              background: "rgba(255,255,255,.08)",
              backdropFilter: "blur(20px)",
              WebkitBackdropFilter: "blur(20px)",
              border: "1px solid rgba(255,255,255,.15)",
              boxShadow: "0 8px 32px rgba(0,0,0,.25)",
              opacity: 1,
            }}
          >
            <div className="flex items-center justify-center gap-1.5 mb-4">
              <div className="text-[10px] font-semibold tracking-[3px] uppercase" style={{ color: "#7ec89a", opacity: 1 }}>
                KEY HIGHLIGHTS
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
              {highlights.map((h) => (
                <div
                  key={h.title}
                  className="flex flex-col items-center text-center gap-2.5 rounded-xl py-4 px-3 transition-all duration-300 hover:scale-[1.03]"
                  style={{ background: "rgba(255,255,255,.06)", border: "1px solid rgba(255,255,255,.1)", opacity: 1 }}
                >
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{ background: "rgba(126,200,154,.15)", border: "1px solid rgba(126,200,154,.25)", opacity: 1 }}
                  >
                    <h.icon className="w-5 h-5" style={{ color: "#7ec89a", opacity: 1 }} />
                  </div>
                  <div style={{ opacity: 1 }}>
                    <div className="text-[13px] font-semibold leading-snug mb-0.5" style={{ color: "#ffffff", opacity: 1 }}>{h.title}</div>
                    <div className="text-[11px] leading-relaxed" style={{ color: "rgba(255,255,255,.7)", opacity: 1 }}>{h.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between mt-4 px-2 max-sm:flex-col max-sm:gap-1" style={{ opacity: 1 }}>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full animate-pulse" style={{ background: "#7ec89a" }} />
              <span className="text-xs" style={{ color: "#ffffff", opacity: 1 }}>
                <strong style={{ color: "#7ec89a" }}>제1기 과정 진행 중</strong> · AI 안내 도우미가 대기하고 있습니다
              </span>
            </div>
            <span className="text-[10px]" style={{ color: "#ffffff", opacity: 1 }}>환경재단 × 매일경제 공동기획</span>
          </div>
        </div>
      </div>
    </div>
  );
}
