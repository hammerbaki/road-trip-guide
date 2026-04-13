import { type AgentMode } from "@shared/schema";

interface ModeSwitcherProps {
  mode: AgentMode;
  onModeChange: (mode: AgentMode) => void;
}

export function ModeSwitcher({ mode, onModeChange }: ModeSwitcherProps) {
  const isClevelActive = mode === "clevel";

  const baseBtn = (targetMode: AgentMode) => {
    if (isClevelActive) {
      return `
        flex items-center px-2 sm:px-4 py-1.5 sm:py-2.5 rounded-md transition-all duration-200
        ${mode === targetMode ? "exec-mode-active" : "exec-mode-inactive hover:opacity-80"}
      `;
    }
    return `
      flex items-center px-2 sm:px-4 py-1.5 sm:py-2.5 rounded-md transition-all duration-200
      ${mode === targetMode
        ? "bg-background text-foreground shadow-sm"
        : "text-muted-foreground hover:text-foreground"
      }
    `;
  };

  return (
    <div
      className={`flex items-center gap-1 p-1 rounded-lg ${isClevelActive ? "exec-mode-bg" : "bg-muted"}`}
      data-testid="mode-switcher"
    >
      <button
        onClick={() => onModeChange("brand")}
        data-testid="button-mode-brand"
        className={baseBtn("brand")}
      >
        <div className="flex flex-col items-start text-left min-w-0">
          <span className="text-xs sm:text-sm font-bold leading-tight whitespace-nowrap">브랜드 아틀라스</span>
          <span className={`text-[9px] sm:text-[10px] leading-tight mt-0.5 whitespace-nowrap ${isClevelActive ? "opacity-60" : mode === "brand" ? "text-muted-foreground" : "text-muted-foreground/70"}`}>
            멀티 브랜드 AI 세일즈/CS
          </span>
        </div>
      </button>
      <button
        onClick={() => onModeChange("career")}
        data-testid="button-mode-career"
        className={baseBtn("career")}
      >
        <div className="flex flex-col items-start text-left min-w-0">
          <span className="text-xs sm:text-sm font-bold leading-tight whitespace-nowrap">커리어 아틀라스</span>
          <span className={`text-[9px] sm:text-[10px] leading-tight mt-0.5 whitespace-nowrap ${isClevelActive ? "opacity-60" : mode === "career" ? "text-muted-foreground" : "text-muted-foreground/70"}`}>
            AI 커리어/심리 상담사
          </span>
        </div>
      </button>
      <button
        onClick={() => onModeChange("clevel")}
        data-testid="button-mode-clevel"
        className={baseBtn("clevel")}
      >
        <div className="flex flex-col items-start text-left min-w-0">
          <span className="text-xs sm:text-sm font-bold leading-tight whitespace-nowrap">정무감각 아틀라스</span>
          <span className={`text-[9px] sm:text-[10px] leading-tight mt-0.5 whitespace-nowrap ${isClevelActive ? "opacity-60" : mode === "clevel" ? "text-muted-foreground" : "text-muted-foreground/70"}`}>
            C-Level 경영진을 위한 AI 전략 참모
          </span>
        </div>
      </button>
      <button
        onClick={() => onModeChange("conference")}
        data-testid="button-mode-conference"
        className={baseBtn("conference")}
      >
        <div className="flex flex-col items-start text-left min-w-0">
          <span className="text-xs sm:text-sm font-bold leading-tight whitespace-nowrap">원우회 아틀라스</span>
          <span className={`text-[9px] sm:text-[10px] leading-tight mt-0.5 whitespace-nowrap ${isClevelActive ? "opacity-60" : mode === "conference" ? "text-muted-foreground" : "text-muted-foreground/70"}`}>
            프리미엄 컨퍼런스 및 최고위 과정 AI 비서
          </span>
        </div>
      </button>
      <button
        onClick={() => onModeChange("samsung-ir")}
        data-testid="button-mode-samsung-ir"
        className={baseBtn("samsung-ir")}
      >
        <div className="flex flex-col items-start text-left min-w-0">
          <span className="text-xs sm:text-sm font-bold leading-tight whitespace-nowrap">삼성 IR 아틀라스</span>
          <span className={`text-[9px] sm:text-[10px] leading-tight mt-0.5 whitespace-nowrap ${isClevelActive ? "opacity-60" : mode === "samsung-ir" ? "text-muted-foreground" : "text-muted-foreground/70"}`}>
            삼성전자 IR 투자자 응대 AI
          </span>
        </div>
      </button>
      <button
        onClick={() => onModeChange("namyeongdong")}
        data-testid="button-mode-namyeongdong"
        className={baseBtn("namyeongdong")}
      >
        <div className="flex flex-col items-start text-left min-w-0">
          <span className="text-xs sm:text-sm font-bold leading-tight whitespace-nowrap">남영동 맛집</span>
          <span className={`text-[9px] sm:text-[10px] leading-tight mt-0.5 whitespace-nowrap ${isClevelActive ? "opacity-60" : mode === "namyeongdong" ? "text-muted-foreground" : "text-muted-foreground/70"}`}>
            AI 맛집 가이드
          </span>
        </div>
      </button>
    </div>
  );
}
