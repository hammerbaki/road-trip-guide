import React from "react";
import type { CardProps } from "@/components/dynamic-viewer";

const infoItems = [
  { icon: "📅", label: "기간", value: "2026. 2. 26 ~ 5. 7", sub: "매주 목요일, 10주" },
  { icon: "🕕", label: "시간", value: "오후 6시 ~ 9시", sub: "매주 목요일 저녁" },
  { icon: "📍", label: "장소", value: "반얀트리 호텔", sub: "서울 중구 장충단로 60" },
  { icon: "💰", label: "참가비", value: "1인 1,500만원", sub: "워크숍 500만원 별도", highlight: true },
];

const qualifications = [
  "AI 전환을 추진하는 기업 최고경영자",
  "AI 생태계 구축을 위한 정책입안 공직자",
  "AI 금융·디지털 혁신을 선도하는 금융기관장",
  "기후·에너지·AI 윤리 분야 학계 및 시민단체 대표",
  "글로벌 AI 규제·거버넌스 분야 법률가",
];

const steps = [
  { icon: "📝", label: "원서접수" },
  { icon: "📋", label: "서류전형" },
  { icon: "✅", label: "합격발표" },
  { icon: "🎓", label: "등록" },
];

export default function CardEnrollment({ isChatOpen }: CardProps) {
  return (
    <div className="w-full h-full flex-1 bg-white rounded-lg overflow-hidden overflow-y-auto">
      <div
        className="transition-[padding] duration-[1200ms] ease-[cubic-bezier(0.22,0.61,0.36,1)]"
        style={{ paddingRight: isChatOpen ? 420 : 0 }}
      >
        <div
          className="relative text-white"
          style={{ background: "linear-gradient(135deg,#2d8c4e 0%,#1a6b38 100%)", padding: "24px 24px 28px" }}
        >
          <div className="absolute left-0 right-0" style={{ bottom: -16, height: 32, background: "#fff", borderRadius: "16px 16px 0 0" }} />
          <span className="inline-block text-xs font-medium mb-2 rounded-full" style={{ background: "rgba(255,255,255,.2)", padding: "3px 12px" }}>
            2026 환경재단 · 매일경제
          </span>
          <h1 className="text-[22px] font-bold max-sm:text-xl">모집요강</h1>
          <p className="text-[13px] mt-1" style={{ opacity: 0.85 }}>
            제1기 AI 리더십 과정 참가자 모집
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 px-6 pt-2 pb-3.5 max-sm:px-4 max-sm:pt-1.5 max-sm:pb-3">
          {infoItems.map((item, i) => (
            <div
              key={item.label}
              className="py-2.5 px-2"
              style={{
                borderBottom: i < 2 ? "1px solid #f0f0f0" : "none",
                borderRight: i % 2 === 0 ? "1px solid #f0f0f0" : "none",
              }}
            >
              <div className="text-lg mb-0.5">{item.icon}</div>
              <div className="text-[10px] text-gray-400 font-semibold" style={{ letterSpacing: 0.5 }}>
                {item.label}
              </div>
              <div className={`text-sm font-semibold mt-0.5 leading-snug ${item.highlight ? "text-[16px]" : ""}`} style={{ color: item.highlight ? "#1a6b38" : "#333" }}>
                {item.value}
              </div>
              <div className="text-xs text-gray-400 mt-px">{item.sub}</div>
            </div>
          ))}
        </div>

        <div className="h-px bg-gray-100 mx-6 max-sm:mx-4" />

        <div className="text-xs font-bold text-gray-400 tracking-wider px-6 pt-3 pb-1.5 max-sm:px-4">지원 자격</div>
        <div className="px-6 pb-3.5 max-sm:px-4 max-sm:pb-3">
          {qualifications.map((q) => (
            <div key={q} className="flex items-start gap-2 mb-1.5">
              <div className="w-1.5 h-1.5 rounded-full shrink-0 mt-1.5" style={{ background: "#2d8c4e" }} />
              <span className="text-xs text-gray-600 leading-relaxed">{q}</span>
            </div>
          ))}
        </div>

        <div className="h-px bg-gray-100 mx-6 max-sm:mx-4" />

        <div className="text-xs font-bold text-gray-400 tracking-wider px-6 pt-3 pb-1.5 max-sm:px-4">신청 절차</div>
        <div className="px-6 pb-3.5 max-sm:px-4 max-sm:pb-3">
          <div className="flex items-center justify-between">
            {steps.map((s, i) => (
              <React.Fragment key={s.label}>
                <div className="flex-1 text-center">
                  <div
                    className="w-[38px] h-[38px] rounded-full flex items-center justify-center mx-auto mb-1 text-base max-sm:w-[34px] max-sm:h-[34px] max-sm:text-sm"
                    style={{ background: "#e8f5e9" }}
                  >
                    {s.icon}
                  </div>
                  <div className="text-xs font-semibold text-gray-800 max-sm:text-[10px]">{s.label}</div>
                </div>
                {i < steps.length - 1 && <span className="text-gray-300 text-sm shrink-0 -mx-1 pb-4">▸</span>}
              </React.Fragment>
            ))}
          </div>
        </div>

        <div className="h-px bg-gray-100 mx-6 max-sm:mx-4" />

        <div className="flex flex-col sm:flex-row gap-2 px-6 py-4 max-sm:px-4 max-sm:py-3.5">
          <a
            href="mailto:ai@greenfund.org?subject=[AI 리더십 과정] 수강 신청 문의&body=안녕하세요.%0A%0A제1기 AI 리더십 과정에 관심이 있어 문의드립니다.%0A%0A이름:%0A소속/직위:%0A연락처:%0A%0A감사합니다."
            className="flex-1 flex items-center justify-center gap-2 rounded-lg px-5 py-3 text-[13px] font-semibold text-white no-underline transition-all hover:-translate-y-px"
            style={{ background: "linear-gradient(135deg,#2d8c4e,#1a6b38)" }}
          >
            <span className="text-[15px]">✉️</span>이메일 신청 (ai@greenfund.org)
          </a>
          <a
            href="tel:02-2011-4355"
            className="flex-1 flex items-center justify-center gap-2 rounded-lg px-5 py-3 text-[13px] font-semibold text-gray-500 no-underline bg-gray-50 transition-all hover:bg-gray-100"
            style={{ border: "1.5px solid #ddd" }}
          >
            <span className="text-[15px]">📞</span>전화 문의 (02-2011-4355)
          </a>
        </div>

        <div className="bg-gray-50 border-t border-gray-100 py-3 px-6 max-sm:px-4 max-sm:py-2.5">
          <div className="flex justify-center gap-3.5 flex-wrap text-xs text-gray-400">
            <span className="flex items-center gap-1">
              📧 <a href="mailto:ai@greenfund.org" className="no-underline font-medium" style={{ color: "#2d8c4e" }}>ai@greenfund.org</a>
            </span>
            <span className="flex items-center gap-1">📞 02-2011-4355, 4369, 4304</span>
          </div>
          <div className="flex justify-center mt-1 text-xs text-gray-400">
            <span className="flex items-center gap-1">🏦 기업은행 035-064530-01-052 (환경재단)</span>
          </div>
        </div>
      </div>
    </div>
  );
}
