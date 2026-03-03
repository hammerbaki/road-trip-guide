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
        flex items-center px-4 py-2.5 rounded-md transition-all duration-200
        ${mode === targetMode ? "exec-mode-active" : "exec-mode-inactive hover:opacity-80"}
      `;
    }
    return `
      flex items-center px-4 py-2.5 rounded-md transition-all duration-200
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
        onClick={() => onModeChange("career")}
        data-testid="button-mode-career"
        className={baseBtn("career")}
      >
        <div className="flex flex-col items-start text-left">
          <span className="text-sm font-bold leading-tight">커리어 아틀라스</span>
          <span className={`text-[10px] leading-tight mt-0.5 ${isClevelActive ? "opacity-60" : mode === "career" ? "text-muted-foreground" : "text-muted-foreground/70"}`}>
            전화 한 통으로 연결되는 100% 익명 AI 상담사
          </span>
        </div>
      </button>
      <button
        onClick={() => onModeChange("brand")}
        data-testid="button-mode-brand"
        className={baseBtn("brand")}
      >
        <div className="flex flex-col items-start text-left">
          <span className="text-sm font-bold leading-tight">브랜드 아틀라스</span>
          <span className={`text-[10px] leading-tight mt-0.5 ${isClevelActive ? "opacity-60" : mode === "brand" ? "text-muted-foreground" : "text-muted-foreground/70"}`}>
            브랜드 데이터를 학습해 실시간 응대하는 AI 매니저
          </span>
        </div>
      </button>
      <button
        onClick={() => onModeChange("clevel")}
        data-testid="button-mode-clevel"
        className={baseBtn("clevel")}
      >
        <div className="flex flex-col items-start text-left">
          <span className="text-sm font-bold leading-tight">정무감각 아틀라스</span>
          <span className={`text-[10px] leading-tight mt-0.5 ${isClevelActive ? "opacity-60" : mode === "clevel" ? "text-muted-foreground" : "text-muted-foreground/70"}`}>
            C-Level 경영진을 위한 AI 전략 참모
          </span>
        </div>
      </button>
    </div>
  );
}
