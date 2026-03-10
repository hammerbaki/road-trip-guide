import type { CardProps } from "@/components/dynamic-viewer";

const facilities = [
  { icon: "💆", name: "반얀트리 스파", detail: "11개 트리트먼트 룸", hours: "11:00~21:00" },
  { icon: "🏊", name: "수영장", detail: "실내외 수영장", hours: "06:00~21:00" },
  { icon: "🏋️", name: "피트니스", detail: "2개 층, 요가·클라이밍", hours: "06:00~22:00" },
  { icon: "⛳", name: "골프 연습장", detail: "26섹션, 3D 스크린 골프", hours: "06:00~22:00" },
  { icon: "🎾", name: "테니스 코트", detail: "투숙객 매일 2시간 무료", hours: "07:00~22:00" },
  { icon: "♨️", name: "사우나", detail: "허브 사우나실", hours: "06:00~22:00" },
];

const diningList = [
  "🍽️ 그라넘 다이닝 라운지",
  "🥂 페스타 바이 충후",
  "🍜 멤버스 레스토랑",
  "🍸 문 바",
  "☕ 멤버스 라운지",
  "🥐 델리앤/몽 상 클레르",
];

const transport = [
  { icon: "✈️", text: "김포공항", bold: "30분" },
  { icon: "✈️", text: "인천공항", bold: "60분" },
  { icon: "🚂", text: "서울역", bold: "15분" },
  { icon: "🗼", text: "N서울타워", bold: "15분" },
];

export default function CardVenue({ isChatOpen }: CardProps) {
  return (
    <div className="w-full h-full flex-1 bg-white rounded-lg overflow-hidden overflow-y-auto">
      <div
        className="transition-[padding] duration-[1200ms] ease-[cubic-bezier(0.22,0.61,0.36,1)]"
        style={{ paddingRight: isChatOpen ? 450 : 0 }}
      >
        <div
          className="relative overflow-hidden flex items-end sm:h-[180px] h-[140px]"
          style={{ background: "linear-gradient(135deg,#1a1a2e 0%,#16213e 50%,#0f3460 100%)", padding: "18px 24px" }}
        >
          <div
            className="absolute rounded-full pointer-events-none"
            style={{ top: 16, right: 16, width: 80, height: 80, border: "2px solid rgba(255,255,255,.08)" }}
          />
          <div className="relative z-10 text-white max-sm:px-0">
            <span
              className="inline-block rounded text-[10px] font-semibold mb-1.5"
              style={{ background: "rgba(212,175,55,.3)", border: "1px solid rgba(212,175,55,.5)", color: "#f0d68a", padding: "2px 10px" }}
            >
              5성급 럭셔리 호텔
            </span>
            <h1 className="text-[19px] font-bold sm:text-[21px]">반얀트리 클럽 앤 스파 서울</h1>
            <div className="text-xs mt-0.5" style={{ opacity: 0.7 }}>
              Banyan Tree Club &amp; Spa Seoul
            </div>
            <div className="text-xs mt-0.5" style={{ color: "#d4af37" }}>
              ★★★★★
            </div>
          </div>
        </div>

        <a
          href="https://www.banyantree.com/ko/south-korea/club-and-spa-seoul"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 mx-6 my-2.5 px-3.5 py-2 rounded-lg no-underline transition-colors max-sm:mx-4 max-sm:my-2"
          style={{ background: "#f0f7ff", border: "1px solid #d4e6f9" }}
        >
          <span className="text-[15px]">🌐</span>
          <span className="flex-1 flex flex-col">
            <span className="text-xs font-medium" style={{ color: "#2980b9" }}>banyantree.com</span>
            <span className="text-[10px] text-gray-400">공식 웹사이트</span>
          </span>
          <span className="text-[13px]" style={{ color: "#2980b9" }}>→</span>
        </a>

        <div className="text-xs font-bold text-gray-400 tracking-wider px-6 pt-2 pb-1 max-sm:px-4">위치 및 교통</div>
        <div className="px-6 pb-3 max-sm:px-4 max-sm:pb-2.5">
          <div className="text-[13px] text-gray-800 font-medium mb-1.5">📍 서울 중구 장충단로 60</div>
          <div className="flex flex-wrap gap-1">
            {transport.map((t) => (
              <div key={t.text} className="inline-flex items-center gap-1 bg-gray-50 border border-gray-100 rounded-md px-2 py-1 text-xs text-gray-500">
                {t.icon} {t.text} <strong className="text-gray-800">{t.bold}</strong>
              </div>
            ))}
          </div>
        </div>

        <div className="h-px bg-gray-100 mx-6 max-sm:mx-4" />

        <div className="text-xs font-bold text-gray-400 tracking-wider px-6 pt-2 pb-1 max-sm:px-4">주요 시설</div>
        <div className="px-6 pb-3 max-sm:px-4 max-sm:pb-2.5">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
            {facilities.map((f) => (
              <div key={f.name} className="bg-gray-50 rounded-lg p-2.5">
                <div className="flex items-center gap-1 mb-0.5">
                  <span className="text-[15px]">{f.icon}</span>
                  <span className="text-xs font-semibold text-gray-800">{f.name}</span>
                </div>
                <div className="text-[10.5px] text-gray-400 leading-snug">{f.detail}</div>
                <div className="text-[10px] font-medium mt-px" style={{ color: "#2d8c4e" }}>
                  {f.hours}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="h-px bg-gray-100 mx-6 max-sm:mx-4" />

        <div className="text-xs font-bold text-gray-400 tracking-wider px-6 pt-2 pb-1 max-sm:px-4">다이닝</div>
        <div className="px-6 pb-3 max-sm:px-4 max-sm:pb-2.5">
          <div className="flex flex-wrap gap-1">
            {diningList.map((d) => (
              <span
                key={d}
                className="inline-flex items-center gap-0.5 rounded-md px-2 py-0.5 text-xs"
                style={{ background: "#fef9ee", border: "1px solid #fde8b5", color: "#8b6914" }}
              >
                {d}
              </span>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2.5 mx-6 mb-3 rounded-lg p-3 max-sm:mx-4 max-sm:mb-2.5" style={{ background: "#e8f5e9" }}>
          <span className="text-2xl shrink-0">🎓</span>
          <div className="text-xs leading-relaxed" style={{ color: "#1a6b38" }}>
            <strong className="font-bold">AI 리더십 과정 강의</strong>
            <br />
            매주 목요일 오후 6시~9시 · 호텔 내 주차 가능
          </div>
        </div>

        <div className="bg-gray-50 border-t border-gray-100 py-3 px-6 max-sm:px-4 max-sm:py-2.5 max-sm:flex-col max-sm:gap-2">
          <div className="flex justify-between max-sm:flex-col max-sm:gap-2">
            {[
              { label: "호텔 대표전화", value: "02-2250-8000", href: "tel:+82-2-2250-8000" },
              { label: "스파 예약", value: "02-2250-8115", href: "tel:+82-2-2250-8115" },
              { label: "과정 사무국", value: "02-2011-4355", href: "tel:02-2011-4355" },
            ].map((c) => (
              <div key={c.label} className="text-center max-sm:text-left max-sm:flex max-sm:items-center max-sm:gap-2">
                <div className="text-[9px] text-gray-400 font-semibold">{c.label}</div>
                <div className="text-xs font-semibold mt-0.5">
                  <a href={c.href} className="no-underline" style={{ color: "#2d8c4e" }}>
                    {c.value}
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
