import React from "react";

/**
 * 교수진 프로필 데이터.
 * photoSrc에는 실제 배포 시 base64 data URI 또는 이미지 경로를 넣으세요.
 * 예: "data:image/jpeg;base64,/9j/4AAQ..." 또는 "/images/faculty/kim.jpg"
 */
interface FacultyMember {
  name: string;
  title: string;
  org?: string;
  role: string;
  photoSrc: string;
}

const faculty: FacultyMember[] = [
  { name: "김문수", title: "주임교수", org: "AI고용학회 회장", role: "AI 업무 지능·바이브코딩", photoSrc: "" },
  { name: "최기영", title: "전 과학기술정보통신부 장관", role: "미중 AI 패권·국가 전략", photoSrc: "" },
  { name: "임문영", title: "국가AI전략위원회 부위원장", role: "AI 산업 동향·거버넌스", photoSrc: "" },
  { name: "김정호", title: "KAIST 석좌교수", role: "반도체 패권·삼성전자 AI 전략", photoSrc: "" },
  { name: "이상엽", title: "KAIST 연구부총장", role: "AI와 바이오테크놀로지", photoSrc: "" },
  { name: "정준선", title: "KAIST 교수", role: "뇌과학으로 인간을 성찰하다", photoSrc: "" },
  { name: "강정수", title: "블루닷AI 연구센터장", role: "AI 경제와 비즈니스 기회", photoSrc: "" },
  { name: "한재권", title: "한양대 로봇공학과 교수", role: "로봇과 AI 시대의 생존전략", photoSrc: "" },
];

/** 교수진 프로필 카드 */
export default function CardFaculty() {
  return (
    <div className="w-full max-w-[720px] bg-white rounded-2xl overflow-hidden shadow-md mx-auto">
      {/* Header */}
      <div
        className="relative text-white"
        style={{ background: "linear-gradient(135deg,#2d8c4e 0%,#1a6b38 100%)", padding: "24px 24px 28px" }}
      >
        <div className="absolute left-0 right-0" style={{ bottom: -16, height: 32, background: "#fff", borderRadius: "16px 16px 0 0" }} />
        <span className="inline-block text-xs font-medium mb-2 rounded-full" style={{ background: "rgba(255,255,255,.2)", padding: "3px 12px" }}>
          2026 환경재단 · 매일경제
        </span>
        <h1 className="text-xl font-bold">제1기 AI 리더십 과정 교수진</h1>
        <p className="text-xs mt-1" style={{ opacity: 0.85 }}>
          각 분야 최고 전문가 8인
        </p>
      </div>

      {/* Professor grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-5 max-sm:px-4 max-sm:py-3">
        {faculty.map((f) => (
          <div key={f.name} className="flex items-center gap-3 bg-gray-50 rounded-xl p-3.5">
            {/* Photo */}
            {f.photoSrc ? (
              <img
                src={f.photoSrc}
                alt={f.name}
                className="w-[72px] h-[72px] rounded-full object-cover shrink-0"
                style={{ border: "2px solid #e8f5e9" }}
              />
            ) : (
              <div
                className="w-[72px] h-[72px] rounded-full shrink-0 flex items-center justify-center text-2xl bg-gray-200"
                style={{ border: "2px solid #e8f5e9" }}
              >
                👤
              </div>
            )}

            {/* Info */}
            <div className="flex-1 min-w-0">
              <div className="text-[15px] font-bold text-gray-800">{f.name}</div>
              <div className="text-xs text-gray-500 mt-0.5">{f.title}</div>
              {f.org && (
                <div className="text-[10px] font-semibold" style={{ color: "#2d8c4e" }}>
                  {f.org}
                </div>
              )}
              <div className="text-[10.5px] text-gray-400 mt-1 pt-1 border-t border-gray-200">{f.role}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="bg-gray-50 border-t border-gray-100 py-3.5 px-6 text-center max-sm:px-4 max-sm:py-3">
        <p className="text-xs text-gray-400 leading-relaxed">
          매주 김문수 주임교수의 <strong className="text-gray-600">AI 최신 기술 브리핑</strong>(10분) 포함
          <br />
          <span className="font-semibold" style={{ color: "#2d8c4e" }}>
            환경재단 × 매일경제
          </span>{" "}
          공동기획
        </p>
      </div>
    </div>
  );
}
