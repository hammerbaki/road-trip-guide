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
      {/* temporarily hidden: 커리어 아틀라스, 브랜드 아틀라스 */}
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
    </div>
  );
}
