import React from "react";
import type { CardProps } from "@/components/dynamic-viewer";

type WeekStatus = "past" | "current" | "future" | "workshop" | "final";

interface WeekData {
  num: string;
  date: string;
  lectures: string[];
  status: WeekStatus;
}

const weeks: WeekData[] = [
  { num: "1주", date: "2/26", lectures: ["개강식", "AI 대전환 시대 — 정부·기업·시민사회의 역할"], status: "past" },
  { num: "2주", date: "3/5", lectures: ["미중 AI 패권 경쟁과 대한민국의 전략", "재생에너지 확대와 전력수요 대응"], status: "past" },
  { num: "3주", date: "3/12", lectures: ["기후위기, 담대한 전환으로", "생성 AI 시대의 알고리즘 공정성"], status: "current" },
  { num: "4주", date: "3/19", lectures: ["AI 업무 지능 높이기 — 바이브코딩", "AI로 진화하는 산업 생태계"], status: "future" },
  { num: "5주", date: "3/26", lectures: ["반도체 패권 경쟁과 삼성전자 AI 전략", "AI 경제와 비즈니스 기회"], status: "future" },
  { num: "6주", date: "4/2", lectures: ["로봇과 AI 시대의 생존전략", "음성인식 현재와 미래"], status: "future" },
  { num: "워크숍", date: "4/19~23 · 5일", lectures: ["항저우 인사이트 투어", "알리바바·Brain.co·Rokid·지리자동차·Unitree"], status: "workshop" },
  { num: "7주", date: "4/16", lectures: ["AI와 바이오테크놀로지", "뉴럴링크 — 뇌공학이 바꾸는 미래"], status: "future" },
  { num: "8주", date: "4/23", lectures: ["뇌과학으로 인간을 성찰하다", "AI 시대, 법과 윤리"], status: "future" },
  { num: "9주", date: "4/30", lectures: ["AI 산업 동향과 거버넌스", "AI 시대, 경량문명의 탄생"], status: "future" },
  { num: "10주", date: "5/7", lectures: ["인류의 미래와 인공지능의 위험", "수료식"], status: "final" },
];

function dotStyle(status: WeekStatus): React.CSSProperties {
  const base: React.CSSProperties = { width: 12, height: 12, borderRadius: "50%", flexShrink: 0, zIndex: 1 };
  switch (status) {
    case "past":
      return { ...base, background: "#ccc", border: "3px solid #bbb" };
    case "current":
      return { ...base, background: "#2d8c4e", border: "3px solid #2d8c4e", boxShadow: "0 0 0 4px rgba(45,140,78,.2)" };
    case "workshop":
      return { ...base, background: "#e8a838", border: "3px solid #e8a838", width: 16, height: 16, marginLeft: -2 };
    case "final":
      return { ...base, background: "#1a6b38", border: "3px solid #1a6b38" };
    default:
      return { ...base, background: "#fff", border: "3px solid #2d8c4e" };
  }
}

export default function CardCurriculum({ isChatOpen }: CardProps) {
  return (
    <div className="w-full h-full flex-1 bg-white rounded-lg overflow-hidden overflow-y-auto">
      <div
        className="transition-[padding] duration-[1200ms] ease-[cubic-bezier(0.22,0.61,0.36,1)]"
        style={{ paddingRight: isChatOpen ? 450 : 0 }}
      >
        <div
          className="relative text-white"
          style={{ background: "linear-gradient(135deg,#2d8c4e 0%,#1a6b38 100%)", padding: "24px 24px 28px" }}
        >
          <div className="absolute left-0 right-0" style={{ bottom: -16, height: 32, background: "#fff", borderRadius: "16px 16px 0 0" }} />
          <span className="inline-block text-xs font-medium mb-2 rounded-full" style={{ background: "rgba(255,255,255,.2)", padding: "3px 12px" }}>
            2026 환경재단 · 매일경제
          </span>
          <h1 className="text-xl font-bold leading-snug">
            제1기 AI 리더십 과정
            <br />
            10주 커리큘럼
          </h1>
          <p className="text-xs mt-1" style={{ opacity: 0.85 }}>
            매주 목요일 오후 6시~9시 · 반얀트리 클럽 앤 스파 서울
          </p>
        </div>

        <div className="px-6 pt-2.5 pb-4 sm:grid sm:grid-cols-2 sm:gap-x-6 max-sm:px-4 max-sm:pt-2 max-sm:pb-3.5">
          {weeks.map((w, i) => {
            const isLast = i === weeks.length - 1;
            const isPast = w.status === "past";
            const isWorkshop = w.status === "workshop";
            const numColor = isPast ? "#999" : isWorkshop ? "#e8a838" : "#2d8c4e";

            return (
              <div className="flex gap-3.5 relative" key={w.num}>
                <div className="flex flex-col items-center shrink-0" style={{ width: 16 }}>
                  <div style={dotStyle(w.status)} />
                  {!isLast && <div className="flex-grow" style={{ width: 2, background: "#e0e0e0", minHeight: 6 }} />}
                </div>

                <div className="flex-1 pb-3.5">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-xs font-bold" style={{ color: numColor }}>
                      {w.num}
                    </span>
                    <span className="text-xs text-gray-400">{w.date}</span>
                  </div>

                  {isWorkshop ? (
                    <div className="rounded-lg p-2.5 mb-0.5" style={{ background: "linear-gradient(135deg,#fef9ee,#fdf2dc)", border: "1px solid #f0d68a" }}>
                      {w.lectures.map((l) => (
                        <div key={l} className="text-xs text-gray-700 leading-relaxed flex items-start gap-1">
                          <span className="font-bold" style={{ color: "#e8a838" }}>
                            ·
                          </span>
                          {l}
                        </div>
                      ))}
                    </div>
                  ) : (
                    w.lectures.map((l) => (
                      <div key={l} className={`text-xs leading-relaxed flex items-start gap-1 ${isPast ? "text-gray-400" : "text-gray-700"}`}>
                        <span className="font-bold" style={{ color: "#2d8c4e" }}>
                          ·
                        </span>
                        {l}
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="bg-gray-50 border-t border-gray-100 py-3.5 px-6 text-center max-sm:px-4 max-sm:py-3">
          <p className="text-xs text-gray-400 leading-relaxed">
            매주 김문수 주임교수의 <strong className="text-gray-600">AI 최신 기술 브리핑</strong> 포함
            <br />
            <span className="font-semibold" style={{ color: "#2d8c4e" }}>
              환경재단 × 매일경제
            </span>{" "}
            공동기획
          </p>
        </div>
      </div>
    </div>
  );
}
