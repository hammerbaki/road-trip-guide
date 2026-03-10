import { useState, useEffect, useRef } from "react";

const companies = [
  {name:"BNZ파트너스",title:"대표이사"},{name:"BYN블랙야크",title:"회장"},{name:"Global Industry Hub",title:"CEO"},
  {name:"HD한국조선해양",title:"수석AI연구원"},{name:"HDC",title:"대표이사"},{name:"NH농협캐피탈",title:"상무"},
  {name:"NH투자증권",title:"AI솔루션본부장"},{name:"OCI",title:"상무"},{name:"S&L Partners",title:"변호사"},
  {name:"SK이노베이션",title:"부사장"},{name:"SK텔레콤",title:"부사장"},{name:"경기주택공사",title:"사장"},
  {name:"건설공제조합",title:"본부장"},{name:"깨끗한나라",title:"회장"},{name:"농협대학교",title:"전 총장"},
  {name:"당근마켓",title:"대외정책팀장"},{name:"더불어민주당",title:"국회의원"},{name:"디섹",title:"회장"},
  {name:"매일경제신문사",title:"논설실장"},{name:"법무법인 원",title:"대표변호사"},{name:"법무법인 진성",title:"변호사"},
  {name:"부천국제판타스틱영화제",title:"조직위원장"},{name:"빙그레",title:"신공장추진단장"},{name:"삼성글로벌리서치",title:"사장"},
  {name:"삼성물산 건설",title:"부사장"},{name:"삼성전자",title:"상무"},{name:"삼양사",title:"경영지원PU장"},
  {name:"서울문화재단",title:"이사장"},{name:"신세계",title:"디지털이노베이션"},{name:"신성이엔지",title:"대표이사"},
  {name:"신한은행",title:"본부장"},{name:"알루코",title:"회장"},{name:"에듀윌",title:"대표이사 회장"},
  {name:"요진건설산업",title:"이사"},{name:"용진북센",title:"대표이사"},{name:"우리금융경영연구소",title:"대표이사"},
  {name:"이상봉 패션",title:"대표"},{name:"인하대학교",title:"교수"},{name:"제너시스BBQ",title:"그룹 회장"},
  {name:"지오영",title:"상무"},{name:"특허법인 해담",title:"대표 변리사"},{name:"풀무원",title:"전무"},
  {name:"한국필립모리스",title:"부사장"},{name:"한화그룹",title:"사장"},{name:"한화생명보험",title:"상무"},
  {name:"현대차",title:"상무"},{name:"현대차증권",title:"대표이사"},{name:"동아출판",title:"대표"},
  {name:"아이디엔콘스",title:"상무이사"}
];

const industries = [
  { icon: "🏭", name: "제조" }, { icon: "🏦", name: "금융" }, { icon: "🏗️", name: "건설" },
  { icon: "🛒", name: "유통" }, { icon: "💻", name: "IT/AI" }, { icon: "🍽️", name: "식품" },
  { icon: "📚", name: "출판" }, { icon: "⚡", name: "에너지" }, { icon: "⚖️", name: "법률" },
  { icon: "🎬", name: "문화/예술" }, { icon: "🏛️", name: "정치/공공" }, { icon: "🎓", name: "학계" },
];

export default function NetworkSection() {
  const [showAll, setShowAll] = useState(false);
  const [count, setCount] = useState(0);
  const countRef = useRef(false);
  const statRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (countRef.current) return;
    countRef.current = true;
    let n = 0;
    const timer = setInterval(() => {
      n += 2;
      if (n >= 51) { setCount(51); clearInterval(timer); }
      else setCount(n);
    }, 30);
    return () => clearInterval(timer);
  }, []);

  const displayed = showAll ? companies : companies.slice(0, 24);

  return (
    <div className="section" style={{ background: "#f8f9fb" }} data-testid="section-network">
      <div className="container">
        <div className="section-header">
          <div className="section-label"><span>Executive Network 2026</span></div>
          <h2 className="section-title">원우 네트워크</h2>
          <p className="section-sub">각계 최고위 경영자들이 함께하는 프리미엄 네트워크</p>
        </div>
        <div className="stats-grid">
          <div className="stat-card" ref={statRef}><div className="stat-num">{count}</div><div className="stat-label">참여 원우</div></div>
          <div className="stat-card"><div className="stat-num">12+</div><div className="stat-label">산업 분야</div></div>
          <div className="stat-card"><div className="stat-num">CEO급</div><div className="stat-label">참여자 직급</div></div>
        </div>
        <div className="companies-wrap">
          <div className="venue-section-label">참여 기업 · 직급 (가나다순)</div>
          <div className="companies-grid">
            {displayed.map((c) => (
              <div key={c.name} className="company-item">
                <div className="company-item-name">{c.name}</div>
                <div className="company-item-title">{c.title}</div>
              </div>
            ))}
          </div>
          {!showAll && (
            <button className="show-more-btn" onClick={() => setShowAll(true)} data-testid="btn-show-more-companies">
              전체 {companies.length}개 기업 보기 +{companies.length - 24}
            </button>
          )}
        </div>
        <div style={{ marginBottom: 24 }}>
          <div className="venue-section-label">참여 산업 분야</div>
          <div className="industries-grid">
            {industries.map((ind) => (
              <div key={ind.name} className="industry-item">
                <div className="industry-icon">{ind.icon}</div>
                <div className="industry-name">{ind.name}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="benefits-grid">
          <div className="benefit-card">
            <div className="benefit-header"><span className="benefit-icon">🏛️</span><span className="benefit-title">총원우회 가입</span></div>
            <div className="benefit-desc">수료 즉시 자동 가입. 역대 리더십 과정 수료생들과의 확대 네트워크 연결</div>
          </div>
          <div className="benefit-card">
            <div className="benefit-header"><span className="benefit-icon">🎤</span><span className="benefit-title">AI포럼 연 5회</span></div>
            <div className="benefit-desc">최신 AI 동향, 산업 적용 사례, 정책 변화를 지속적으로 업데이트. 포럼비 참가비 포함</div>
          </div>
        </div>
        <div className="legacy-box">
          <div className="legacy-label">환경재단 역대 리더십 과정</div>
          <div className="legacy-items">
            <div className="legacy-item" style={{ background: "var(--gray-50)", borderColor: "var(--gray-200)" }}><strong style={{ fontSize: 12, color: "var(--gray-400)" }}>2008</strong><span style={{ fontSize: 12, color: "var(--gray-400)" }}>기후변화리더십과정</span></div>
            <div className="legacy-item" style={{ background: "var(--gray-50)", borderColor: "var(--gray-200)" }}><strong style={{ fontSize: 12, color: "var(--gray-400)" }}>2017</strong><span style={{ fontSize: 12, color: "var(--gray-400)" }}>4차 산업혁명 리더십과정</span></div>
            <div className="legacy-item" style={{ background: "var(--gray-50)", borderColor: "var(--gray-200)" }}><strong style={{ fontSize: 12, color: "var(--gray-400)" }}>2021</strong><span style={{ fontSize: 12, color: "var(--gray-400)" }}>ESG 리더십 과정</span></div>
            <div className="legacy-item" style={{ background: "var(--green-pale)", borderColor: "var(--green-mid)" }}><strong style={{ fontSize: 12, color: "var(--green)" }}>2026</strong><span style={{ fontSize: 12, color: "var(--navy)", fontWeight: 600 }}>AI 리더십 과정</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}
