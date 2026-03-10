import type { CardProps } from "@/components/dynamic-viewer";

const companies = [
  { tag: "HUB", color: "#34495e", name: "저장대 혁신밸리" },
  { tag: "AI", color: "#e74c3c", name: "알리바바" },
  { tag: "BCI", color: "#9b59b6", name: "Brain.co" },
  { tag: "AR", color: "#3498db", name: "Rokid" },
  { tag: "EV", color: "#27ae60", name: "지리자동차" },
  { tag: "ROBOT", color: "#e67e22", name: "Unitree" },
];

const dayColors = [
  "linear-gradient(135deg,#e74c3c,#c0392b)",
  "linear-gradient(135deg,#e67e22,#d35400)",
  "linear-gradient(135deg,#f39c12,#e67e22)",
  "linear-gradient(135deg,#27ae60,#1e8449)",
  "linear-gradient(135deg,#3498db,#2980b9)",
];

interface DayItem {
  icon: string;
  text: string;
  bold?: string;
}

interface DayData {
  label: string;
  title: string;
  items: DayItem[];
}

const days: DayData[] = [
  {
    label: "DAY 1",
    title: "출발 · 혁신밸리 (4/19)",
    items: [
      { icon: "✈️", text: "인천 → 항저우" },
      { icon: "🏛️", bold: "저장대 혁신밸리", text: " + Opening Forum" },
      { icon: "🏨", text: "FlyZoo AI호텔 체크인" },
    ],
  },
  {
    label: "DAY 2",
    title: "알리바바 본사 (4/20)",
    items: [
      { icon: "🏢", bold: "알리바바 글로벌센터", text: " + AI Expert Dialogue" },
      { icon: "🎭", bold: "인상서호", text: " 수상 공연 관람" },
    ],
  },
  {
    label: "DAY 3",
    title: "Brain.co · Rokid (4/21)",
    items: [
      { icon: "🧠", bold: "Brain.co", text: " BCI 기술 체험" },
      { icon: "👓", bold: "Rokid", text: " AR/AI 스마트 글라스 체험" },
      { icon: "🌃", text: "첸탕강 레이저쇼" },
    ],
  },
  {
    label: "DAY 4",
    title: "지리자동차 · Unitree (4/22)",
    items: [
      { icon: "🚗", bold: "지리자동차", text: " 스마트공장 견학" },
      { icon: "🤖", bold: "Unitree", text: " 휴머노이드 로봇 체험" },
      { icon: "🏮", text: "허팡제 산책 + VIP 만찬" },
    ],
  },
  {
    label: "DAY 5",
    title: "귀국 (4/23)",
    items: [{ icon: "✈️", text: "항저우 → 인천 (오전 도착)" }],
  },
];

export default function CardHangzhou({ isChatOpen }: CardProps) {
  return (
    <div className="w-full h-full flex-1 bg-white rounded-lg overflow-hidden overflow-y-auto">
      <div
        className="transition-[padding] duration-[1200ms] ease-[cubic-bezier(0.22,0.61,0.36,1)]"
        style={{ paddingRight: isChatOpen ? 420 : 0 }}
      >
        <div
          className="relative text-white overflow-hidden"
          style={{ background: "linear-gradient(135deg,#c0392b 0%,#922b21 60%,#1a1a2e 100%)", padding: "24px 24px 28px" }}
        >
          <div className="absolute rounded-full pointer-events-none" style={{ top: -30, right: -30, width: 100, height: 100, background: "rgba(255,255,255,.06)" }} />
          <div className="absolute left-0 right-0" style={{ bottom: -16, height: 32, background: "#fff", borderRadius: "16px 16px 0 0" }} />
          <span className="inline-block text-xs font-medium mb-2 rounded-full" style={{ background: "rgba(255,255,255,.15)", padding: "3px 14px" }}>
            CEO CLUB INSIGHT TOUR 2026
          </span>
          <h1 className="text-xl font-bold">항저우 인사이트 투어</h1>
          <div className="text-xs mt-0.5" style={{ opacity: 0.85 }}>
            중국 AI 첨단기술 기업 심층 방문
          </div>
          <div className="inline-block rounded-lg text-xs font-semibold mt-2" style={{ background: "rgba(255,255,255,.18)", padding: "4px 14px" }}>
            2026. 4. 19(일) ~ 4. 23(목) · 5일 4박
          </div>
        </div>

        <div className="text-xs font-bold text-gray-400 tracking-wider px-6 pt-1.5 pb-1 max-sm:px-4">방문 기업</div>
        <div className="flex flex-wrap gap-1.5 px-6 pb-3 max-sm:px-4">
          {companies.map((c) => (
            <div key={c.name} className="inline-flex items-center gap-1 bg-gray-50 border border-gray-200 rounded-md px-2.5 py-1 text-xs text-gray-600">
              <span className="text-[9px] text-white font-semibold rounded px-1 py-px" style={{ background: c.color }}>
                {c.tag}
              </span>
              {c.name}
            </div>
          ))}
        </div>

        <div className="h-px bg-gray-100 mx-6 max-sm:mx-4" />

        <div className="px-6 pt-2.5 pb-2 sm:grid sm:grid-cols-2 sm:gap-x-5 max-sm:px-4">
          {days.map((d, i) => (
            <div key={d.label} className={`mb-3 ${i === days.length - 1 ? "sm:col-span-2" : ""}`}>
              <div className="flex items-center gap-2.5 mb-1">
                <div
                  className="flex items-center justify-center rounded-md text-xs font-bold text-white shrink-0"
                  style={{ width: 50, height: 26, background: dayColors[i] }}
                >
                  {d.label}
                </div>
                <div className="text-[13px] font-semibold text-gray-800">{d.title}</div>
              </div>
              <div className="sm:pl-[60px] max-sm:mt-1">
                {d.items.map((item, j) => (
                  <div key={j} className="flex items-start gap-1.5 mb-0.5">
                    <span className="text-[13px] shrink-0 mt-px">{item.icon}</span>
                    <span className="text-[11.5px] text-gray-500 leading-relaxed">
                      {item.bold && <strong className="text-gray-700 font-semibold">{item.bold}</strong>}
                      {item.text}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mx-6 mb-3.5 rounded-lg p-3 max-sm:mx-4" style={{ background: "#fef9ee", border: "1px solid #fde8b5" }}>
          {[
            { label: "참가비", value: "1인 500만원 (VAT 포함)" },
            { label: "포함", value: "5성급 호텔 1인1실, 전 일정 식사, 기업 섭외비, 통역" },
            { label: "불포함", value: "왕복 항공료" },
          ].map((r) => (
            <div key={r.label} className="flex items-start gap-2 mb-1 last:mb-0 text-[11.5px] text-gray-500">
              <span className="font-semibold shrink-0" style={{ color: "#c88500", minWidth: 48 }}>
                {r.label}
              </span>
              <span>{r.value}</span>
            </div>
          ))}
        </div>

        <div className="bg-gray-50 border-t border-gray-100 py-3 px-6 text-center max-sm:px-4 max-sm:py-2.5">
          <p className="text-xs text-gray-400">
            문의: CEO클럽 010-2443-8983 · ceoaiinsight.com
          </p>
        </div>
      </div>
    </div>
  );
}
