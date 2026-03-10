import type { CardProps } from "@/components/dynamic-viewer";

const features = [
  {
    id: "f1",
    icon: "🤝",
    title: "최고위급 네트워크",
    desc: "정부·기업·시민사회·학계·예술 분야 리더들과의 교류. 수료 후 총원우회 가입 및 연 5회 AI포럼으로 지속 연결",
    tags: ["CEO 네트워크", "총원우회", "AI포럼"],
    accent: "#2d8c4e",
    accentDark: "#1a6b38",
    bg: "#e8f5e9",
    barGrad: "linear-gradient(180deg,#2d8c4e,#1a6b38)",
  },
  {
    id: "f2",
    icon: "🤖",
    title: "맞춤형 AI 에이전트",
    desc: "참가자 전원에게 각자의 산업·기업 환경에 맞춘 AI 에이전트를 직접 설계·개발하여 제공. 조직에 즉시 이식 가능",
    tags: ["실전 설계", "기업 맞춤형", "즉시 적용"],
    accent: "#2980b9",
    accentDark: "#1a5276",
    bg: "#e3f2fd",
    barGrad: "linear-gradient(180deg,#2980b9,#1a5276)",
  },
  {
    id: "f3",
    icon: "🌏",
    title: "항저우 현장 워크숍",
    desc: "5일 4박 중국 AI 첨단기업 심층 방문. 알리바바·Brain.co·Rokid·지리자동차·Unitree 등 항저우 6소룡 현장 체감",
    tags: ["5일 4박", "6개 기업 방문", "항저우 6소룡"],
    accent: "#e67e22",
    accentDark: "#d35400",
    bg: "#fff3e0",
    barGrad: "linear-gradient(180deg,#e67e22,#d35400)",
  },
];

export default function CardOverview({ isChatOpen }: CardProps) {
  return (
    <div className="w-full h-full flex-1 bg-white rounded-lg overflow-hidden overflow-y-auto">
      <div
        className="transition-[padding] duration-[1200ms] ease-[cubic-bezier(0.22,0.61,0.36,1)]"
        style={{ paddingRight: isChatOpen ? 420 : 0 }}
      >
        <div
          className="relative text-white"
          style={{ background: "linear-gradient(135deg,#0a1628 0%,#1a3a5c 60%,#2d8c4e 100%)", padding: "24px 24px 28px" }}
        >
          <div
            className="absolute left-0 right-0"
            style={{ bottom: -16, height: 32, background: "#fff", borderRadius: "16px 16px 0 0" }}
          />
          <span className="inline-block text-xs font-medium mb-2 rounded-full" style={{ background: "rgba(255,255,255,.15)", padding: "3px 12px" }}>
            2026 환경재단 · 매일경제
          </span>
          <h1 className="text-xl font-bold">제1기 AI 리더십 과정</h1>
          <p className="text-xs mt-1" style={{ opacity: 0.8 }}>
            AI를 아는 리더를 넘어, 설계하는 리더로
          </p>
        </div>

        <div className="px-6 pt-2 pb-1 max-sm:px-4">
          <p className="text-[13px] text-gray-600 leading-relaxed">
            글로벌 AI 혁명이 산업과 사회 전반의 질서를 재편하는 지금, 경영자에게 필요한 것은{" "}
            <strong className="text-[#1a3a5c]">기술의 이해를 넘은 전략적 설계 역량</strong>입니다. 본 과정은 AI와 지속가능성을 통합적으로 다루는 국내
            유일의 최고위 경영자 프로그램입니다.
          </p>
        </div>

        <div className="px-6 pt-2 pb-4 flex flex-col gap-3 sm:grid sm:grid-cols-3 sm:gap-2.5 max-sm:px-4">
          {features.map((f) => (
            <div
              key={f.id}
              className="relative flex gap-4 sm:flex-col sm:gap-2.5 rounded-xl p-4 overflow-hidden"
              style={{ background: "#f9f9f9" }}
            >
              <div className="absolute left-0 top-0 bottom-0 w-1 rounded-l-xl" style={{ background: f.barGrad }} />

              <div className="w-11 h-11 rounded-xl flex items-center justify-center text-xl shrink-0" style={{ background: f.bg }}>
                {f.icon}
              </div>

              <div className="flex-1 min-w-0">
                <div className="text-sm font-bold text-gray-800 mb-1">{f.title}</div>
                <div className="text-xs text-gray-500 leading-relaxed">{f.desc}</div>
                <div className="flex flex-wrap gap-1 mt-1.5">
                  {f.tags.map((t) => (
                    <span key={t} className="text-[10px] font-medium rounded px-2 py-0.5" style={{ background: f.bg, color: f.accentDark }}>
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mx-6 mb-3.5 rounded-xl p-3.5 max-sm:mx-4" style={{ background: "linear-gradient(135deg,#f8fffe,#f0faf5)", border: "1px solid #d4edda" }}>
          <div className="text-xs font-bold mb-1.5" style={{ color: "#2d8c4e", letterSpacing: 0.5 }}>
            과정 목표
          </div>
          <div className="text-xs text-gray-600 leading-relaxed">
            <strong className="text-[#1a6b38]">AI 비즈니스 모델 수립</strong>, 기술혁신과 지속가능성을 연결하는{" "}
            <strong className="text-[#1a6b38]">통합적 리더십</strong>, 글로벌 AI 경쟁 속 한국의 전략적 역할 탐색, 정부·기업·시민사회가 함께 만드는{" "}
            <strong className="text-[#1a6b38]">책임 기반 AI 리더십</strong> 모델 구축
          </div>
        </div>

        <div className="bg-gray-50 border-t border-gray-100 py-3.5 px-6 text-center max-sm:px-4 max-sm:py-3">
          <p className="text-xs text-gray-400 leading-relaxed">
            매주 목요일 오후 6~9시 · 반얀트리 클럽 앤 스파 서울 · 10주 과정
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
