import type { CardProps } from "@/components/dynamic-viewer";

const companiesList = [
  { name: "BNZ파트너스", title: "대표이사" },
  { name: "BYN블랙야크", title: "회장" },
  { name: "Global Industry Hub", title: "CEO" },
  { name: "HD한국조선해양", title: "수석AI연구원" },
  { name: "HDC", title: "대표이사" },
  { name: "NH농협캐피탈", title: "상무" },
  { name: "NH투자증권", title: "AI솔루션본부장" },
  { name: "OCI", title: "상무" },
  { name: "S&L Partners", title: "변호사" },
  { name: "SK이노베이션", title: "부사장" },
  { name: "SK텔레콤", title: "부사장" },
  { name: "경기주택공사", title: "사장" },
  { name: "건설공제조합", title: "본부장" },
  { name: "깨끗한나라", title: "회장" },
  { name: "농협대학교", title: "전 총장" },
  { name: "당근마켓", title: "대외정책팀장" },
  { name: "더불어민주당", title: "국회의원" },
  { name: "디섹", title: "회장" },
  { name: "매일경제신문사", title: "논설실장" },
  { name: "법무법인 원", title: "대표변호사" },
  { name: "법무법인 진성", title: "변호사" },
  { name: "부천국제판타스틱영화제", title: "조직위원장" },
  { name: "빙그레", title: "신공장추진단장" },
  { name: "삼성글로벌리서치", title: "사장" },
  { name: "삼성물산 건설", title: "부사장" },
  { name: "삼성전자", title: "상무" },
  { name: "삼양사", title: "경영지원PU장" },
  { name: "서울문화재단", title: "이사장" },
  { name: "신세계", title: "디지털이노베이션" },
  { name: "신성이엔지", title: "대표이사" },
  { name: "신한은행", title: "본부장" },
  { name: "알루코", title: "회장" },
  { name: "에듀윌", title: "대표이사 회장" },
  { name: "요진건설산업", title: "이사" },
  { name: "용진북센", title: "대표이사" },
  { name: "우리금융경영연구소", title: "대표이사" },
  { name: "이상봉 패션", title: "대표" },
  { name: "인하대학교", title: "교수" },
  { name: "제너시스BBQ", title: "그룹 회장" },
  { name: "지오영", title: "상무" },
  { name: "특허법인 해담", title: "대표 변리사" },
  { name: "풀무원", title: "전무" },
  { name: "한국필립모리스", title: "부사장" },
  { name: "한화그룹", title: "사장" },
  { name: "한화생명보험", title: "상무" },
  { name: "현대차", title: "상무" },
  { name: "현대차증권", title: "대표이사" },
  { name: "동아출판", title: "대표" },
  { name: "아이디엔콘스", title: "상무이사" },
];

const industries = [
  { icon: "🏭", name: "제조" },
  { icon: "🏦", name: "금융" },
  { icon: "🏗️", name: "건설" },
  { icon: "🛒", name: "유통" },
  { icon: "💻", name: "IT/AI" },
  { icon: "🍽️", name: "식품" },
  { icon: "📚", name: "출판" },
  { icon: "⚡", name: "에너지" },
  { icon: "⚖️", name: "법률" },
  { icon: "🎬", name: "문화/예술" },
  { icon: "🏛️", name: "정치/공공" },
  { icon: "🎓", name: "학계" },
];

const legacyCourses = [
  { year: "2008", name: "기후변화리더십과정" },
  { year: "2017", name: "4차 산업혁명 리더십과정" },
  { year: "2021", name: "ESG 리더십 과정" },
  { year: "2026", name: "AI 리더십 과정" },
];

export default function CardNetwork({ isChatOpen }: CardProps) {
  return (
    <div className="w-full h-full flex-1 bg-white rounded-lg overflow-hidden overflow-y-auto">
      <div
        className="transition-[padding] duration-[1200ms] ease-[cubic-bezier(0.22,0.61,0.36,1)]"
        style={{ paddingRight: isChatOpen ? 450 : 0 }}
      >
        <div
          className="relative text-white overflow-hidden"
          style={{ background: "linear-gradient(135deg,#1a1a2e 0%,#16213e 50%,#2d8c4e 100%)", padding: "24px 24px 28px" }}
        >
          <div
            className="absolute rounded-full pointer-events-none"
            style={{ top: -20, right: -20, width: 120, height: 120, border: "1px solid rgba(255,255,255,.05)" }}
          />
          <div className="absolute left-0 right-0" style={{ bottom: -16, height: 32, background: "#fff", borderRadius: "16px 16px 0 0" }} />
          <span className="inline-block text-xs font-medium mb-2 rounded-full" style={{ background: "rgba(255,255,255,.15)", padding: "3px 12px" }}>
            EXECUTIVE NETWORK 2026
          </span>
          <h1 className="text-xl font-bold">원우 네트워크</h1>
          <p className="text-xs mt-1" style={{ opacity: 0.8 }}>
            각계 최고위 경영자들이 함께하는 프리미엄 네트워크
          </p>
        </div>

        <div className="flex justify-around py-2 px-6 border-b border-gray-100 sm:px-12 sm:py-2.5 max-sm:px-4 max-sm:py-1.5">
          {[
            { num: "51", label: "참여 원우" },
            { num: "12+", label: "산업 분야" },
            { num: "CEO급", label: "참여자 직급" },
          ].map((s) => (
            <div key={s.label} className="text-center">
              <div className="text-[22px] font-bold max-sm:text-lg" style={{ color: "#2d8c4e" }}>
                {s.num}
              </div>
              <div className="text-[10px] text-gray-400 mt-px">{s.label}</div>
            </div>
          ))}
        </div>

        <div className="text-xs font-bold text-gray-400 tracking-wider px-6 pt-2.5 pb-1 max-sm:px-4">참여 기업 · 직급 (가나다순)</div>
        <div className="flex flex-wrap gap-1.5 px-6 pb-3 max-sm:px-4">
          {companiesList.map((c) => (
            <div key={c.name} className="inline-flex items-center gap-1 bg-gray-50 border border-gray-100 rounded-lg px-3 py-1.5">
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-gray-800">{c.name}</span>
                <span className="text-[10px] text-gray-400">{c.title}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="h-px bg-gray-100 mx-6 max-sm:mx-4" />

        <div className="text-xs font-bold text-gray-400 tracking-wider px-6 pt-2.5 pb-1 max-sm:px-4">참여 산업 분야</div>
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5 px-6 pb-3 max-sm:px-4">
          {industries.map((ind) => (
            <div key={ind.name} className="text-center bg-gray-50 rounded-lg py-2 px-1">
              <div className="text-lg mb-0.5">{ind.icon}</div>
              <div className="text-[10px] text-gray-500 font-medium">{ind.name}</div>
            </div>
          ))}
        </div>

        <div className="h-px bg-gray-100 mx-6 max-sm:mx-4" />

        <div className="text-xs font-bold text-gray-400 tracking-wider px-6 pt-2 pb-1 max-sm:px-4">수료 후 혜택</div>
        <div className="grid grid-cols-2 max-sm:grid-cols-1 gap-2 px-6 pb-3.5 max-sm:px-4">
          <div className="bg-gray-50 rounded-lg p-3.5">
            <div className="flex items-center gap-1.5 mb-1">
              <span className="text-lg">🏛️</span>
              <span className="text-[13px] font-bold text-gray-800">총원우회 가입</span>
            </div>
            <div className="text-xs text-gray-500 leading-relaxed">
              수료 즉시 자동 가입. 역대 리더십 과정 수료생들과의 <span className="font-semibold" style={{ color: "#2d8c4e" }}>확대 네트워크</span> 연결
            </div>
          </div>
          <div className="bg-gray-50 rounded-lg p-3.5">
            <div className="flex items-center gap-1.5 mb-1">
              <span className="text-lg">🎤</span>
              <span className="text-[13px] font-bold text-gray-800">AI포럼 연 5회</span>
            </div>
            <div className="text-xs text-gray-500 leading-relaxed">
              최신 AI 동향, 산업 적용 사례, 정책 변화를 <span className="font-semibold" style={{ color: "#2d8c4e" }}>지속적으로 업데이트</span>. 포럼비 참가비 포함
            </div>
          </div>
        </div>

        <div
          className="mx-6 mb-3.5 rounded-lg p-3 max-sm:mx-4"
          style={{ background: "linear-gradient(135deg,#f8fffe,#f0faf5)", border: "1px solid #d4edda" }}
        >
          <div className="text-xs font-bold mb-1.5" style={{ color: "#2d8c4e" }}>
            환경재단 역대 리더십 과정
          </div>
          <div className="flex flex-wrap gap-1.5">
            {legacyCourses.map((lc) => (
              <span
                key={lc.year}
                className="text-[10.5px] text-gray-600 bg-white rounded px-2.5 py-0.5"
                style={{ border: "1px solid #d4edda" }}
              >
                <strong style={{ color: "#1a6b38" }}>{lc.year}</strong> {lc.name}
              </span>
            ))}
          </div>
        </div>

        <div className="bg-gray-50 border-t border-gray-100 py-3 px-6 text-center max-sm:px-4 max-sm:py-2.5">
          <p className="text-xs text-gray-400 leading-relaxed">
            정부 · 기업 · 시민사회 · 학계 · 예술 · 전문분야 리더 교류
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
