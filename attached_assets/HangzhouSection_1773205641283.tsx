import workshopImg from "@assets/샹하이항저우_modified_1773204506748.png";

export default function HangzhouSection() {
  return (
    <div className="section section-alt" data-testid="section-hangzhou">
      <div className="container">
        {/* 섹션 헤더 */}
        <div className="section-header">
          <div className="section-label">
            <span style={{ color: "#c0392b" }}>China AI Workshop 2026</span>
          </div>
          <h2 className="section-title">중국 AI 기업 탐방 워크숍</h2>
          <p className="section-sub">
            항저우 · 상하이 AI 기업 탐방 | 4. 5(일) ~ 4. 8(수) · 3박 4일
          </p>
        </div>

        {/* 히어로 이미지 */}
        <div
          className="hangzhou-hero"
          style={{
            backgroundImage: `url(${workshopImg})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          <div className="hangzhou-hero-overlay"></div>
          <div className="hangzhou-hero-content">
            <div style={{ fontSize: 12, color: "rgba(255,255,255,0.6)", marginBottom: 6 }}>
              항저우 + 상하이 AI 기업 현장 체감
            </div>
            <div style={{ fontSize: 20, fontWeight: 800, color: "#fff" }}>
              중국 AI 혁신의 심장부
            </div>
          </div>
        </div>

        {/* 도시별 2컬럼 레이아웃 */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 24,
            marginTop: 28,
          }}
        >
          {/* ── 왼쪽 컬럼: 항저우 ── */}
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {/* 항저우 도시 헤더 카드 */}
            <div
              style={{
                background: "#c0392b",
                borderRadius: 10,
                padding: "14px 18px",
                color: "#fff",
              }}
            >
              <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: "0.04em", marginBottom: 4 }}>
                🏙 항저우 (杭州)
              </div>
              <div style={{ fontSize: 12, opacity: 0.85, lineHeight: 1.6 }}>
                중국 디지털 경제와 AI 산업의 핵심 도시
              </div>
              <ul
                style={{
                  margin: "8px 0 0",
                  padding: "0 0 0 14px",
                  fontSize: 11,
                  opacity: 0.9,
                  lineHeight: 1.7,
                }}
              >
                <li>딥시크·유니트리·딥로보틱스 등 '항저우 6소룡' 혁신 생태계 집적</li>
                <li>저장대학교 중심의 산학 협력 AI 생태계</li>
              </ul>
            </div>

            {/* 알리바바 기업 카드 */}
            <div
              style={{
                background: "#fef5e7",
                border: "1px solid #f5d5a0",
                borderLeft: "4px solid #e67e22",
                borderRadius: 10,
                padding: "14px 18px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  marginBottom: 8,
                }}
              >
                <span
                  style={{
                    background: "#e67e22",
                    color: "#fff",
                    fontSize: 10,
                    fontWeight: 700,
                    padding: "2px 7px",
                    borderRadius: 4,
                    letterSpacing: "0.04em",
                  }}
                >
                  AI
                </span>
                <span style={{ fontWeight: 700, fontSize: 14, color: "#7d4e00" }}>
                  알리바바
                </span>
                <span style={{ fontSize: 11, color: "#aaa", marginLeft: "auto" }}>
                  항저우 본사 방문
                </span>
              </div>
              <ul
                style={{
                  margin: 0,
                  padding: "0 0 0 14px",
                  fontSize: 12,
                  color: "#555",
                  lineHeight: 1.7,
                }}
              >
                <li>세계 최대 전자상거래·클라우드·AI 기업 항저우 본사</li>
                <li>달마원(達摩院) — AI·양자공학 전문 연구기관</li>
                <li>알리클라우드, 알리페이, 타오바오 디지털 경제 생태계 체험</li>
              </ul>
              <div style={{ display: "flex", gap: 5, marginTop: 8, flexWrap: "wrap" }}>
                {["AI", "CLOUD", "E-COMMERCE"].map((t) => (
                  <span
                    key={t}
                    style={{
                      background: "rgba(230,126,34,0.12)",
                      color: "#e67e22",
                      fontSize: 10,
                      fontWeight: 700,
                      padding: "2px 6px",
                      borderRadius: 4,
                    }}
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>

            {/* 딥로보틱스 기업 카드 */}
            <div
              style={{
                background: "#fefce8",
                border: "1px solid #f5e5a0",
                borderLeft: "4px solid #f39c12",
                borderRadius: 10,
                padding: "14px 18px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  marginBottom: 8,
                }}
              >
                <span
                  style={{
                    background: "#f39c12",
                    color: "#fff",
                    fontSize: 10,
                    fontWeight: 700,
                    padding: "2px 7px",
                    borderRadius: 4,
                    letterSpacing: "0.04em",
                  }}
                >
                  ROBOT
                </span>
                <span style={{ fontWeight: 700, fontSize: 14, color: "#7d5800" }}>
                  딥로보틱스
                </span>
                <span style={{ fontSize: 11, color: "#aaa", marginLeft: "auto" }}>
                  항저우 6소룡
                </span>
              </div>
              <ul
                style={{
                  margin: 0,
                  padding: "0 0 0 14px",
                  fontSize: 12,
                  color: "#555",
                  lineHeight: 1.7,
                }}
              >
                <li>사족보행 로봇·휴머노이드 로봇 전문 기업 (2017년 설립)</li>
                <li>중국 최초 변전소 완전 자율 점검 실현, 산업용 로봇 선도</li>
                <li>2024년 C라운드 5억 위안(약 930억 원) 조달 성공</li>
              </ul>
              <div style={{ display: "flex", gap: 5, marginTop: 8, flexWrap: "wrap" }}>
                {["ROBOT", "6소룡"].map((t) => (
                  <span
                    key={t}
                    style={{
                      background: "rgba(243,156,18,0.12)",
                      color: "#f39c12",
                      fontSize: 10,
                      fontWeight: 700,
                      padding: "2px 6px",
                      borderRadius: 4,
                    }}
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* ── 오른쪽 컬럼: 상하이 ── */}
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {/* 상하이 도시 헤더 카드 */}
            <div
              style={{
                background: "#2980b9",
                borderRadius: 10,
                padding: "14px 18px",
                color: "#fff",
              }}
            >
              <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: "0.04em", marginBottom: 4 }}>
                🌆 상하이 (上海)
              </div>
              <div style={{ fontSize: 12, opacity: 0.85, lineHeight: 1.6 }}>
                중국 AI 산업의 응용과 국제화 거점
              </div>
              <ul
                style={{
                  margin: "8px 0 0",
                  padding: "0 0 0 14px",
                  fontSize: 11,
                  opacity: 0.9,
                  lineHeight: 1.7,
                }}
              >
                <li>AI 산업 규모 약 400억 위안(약 7.4조 원), 중국 2위</li>
                <li>상하이 기초모델혁신센터 — 중국 최초 대규모 AI 모델 전문 인큐베이터</li>
              </ul>
            </div>

            {/* 센스타임 기업 카드 */}
            <div
              style={{
                background: "#eaf5ee",
                border: "1px solid #c2e0cc",
                borderLeft: "4px solid #27ae60",
                borderRadius: 10,
                padding: "14px 18px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  marginBottom: 8,
                }}
              >
                <span
                  style={{
                    background: "#27ae60",
                    color: "#fff",
                    fontSize: 10,
                    fontWeight: 700,
                    padding: "2px 7px",
                    borderRadius: 4,
                    letterSpacing: "0.04em",
                  }}
                >
                  VISION
                </span>
                <span style={{ fontWeight: 700, fontSize: 14, color: "#1a5c35" }}>
                  센스타임
                </span>
                <span style={{ fontSize: 11, color: "#aaa", marginLeft: "auto" }}>
                  중국 대표 AI 기업
                </span>
              </div>
              <ul
                style={{
                  margin: 0,
                  padding: "0 0 0 14px",
                  fontSize: 12,
                  color: "#555",
                  lineHeight: 1.7,
                }}
              >
                <li>중국 컴퓨터 비전 시장 점유율 1위 (9년 연속), 중국 5대 국가급 AI 플랫폼</li>
                <li>자율주행 UniAD 모델 — CVPR 2023 최우수 논문상 수상</li>
                <li>SenseNova 생성형 AI 플랫폼 — 생성형 AI 매출 비중 77%</li>
                <li>SenseCore — 25,000 PetaFLOPS 규모 AI 컴퓨팅 인프라 보유</li>
              </ul>
              <div style={{ display: "flex", gap: 5, marginTop: 8, flexWrap: "wrap" }}>
                {["VISION", "AI PLATFORM"].map((t) => (
                  <span
                    key={t}
                    style={{
                      background: "rgba(39,174,96,0.12)",
                      color: "#27ae60",
                      fontSize: 10,
                      fontWeight: 700,
                      padding: "2px 6px",
                      borderRadius: 4,
                    }}
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 하단 안내 */}
        <div className="hangzhou-info" style={{ marginTop: 24 }}>
          <div className="hangzhou-info-grid">
            <div>
              <div className="hangzhou-info-label">참가비</div>
              <div className="hangzhou-info-value">
                AI 리더십 과정 참가비(1,500만원)에 3박 4일 해외 연수 비용 포함 (별도 비용 없음)
              </div>
            </div>
          </div>
        </div>
        <p style={{ textAlign: "center", fontSize: 12, color: "var(--gray-400)", marginTop: 12 }}>
          상세 일정은 확정 후 별도 안내 예정 · 문의: 환경재단 AI 리더십 과정 사무국 02-2011-4355 · ai@greenfund.org
        </p>
      </div>
    </div>
  );
}
