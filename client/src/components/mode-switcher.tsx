import { type AgentMode } from "@shared/schema";
import { Mountain, Briefcase } from "lucide-react";

interface ModeSwitcherProps {
  mode: AgentMode;
  onModeChange: (mode: AgentMode) => void;
}

export function ModeSwitcher({ mode, onModeChange }: ModeSwitcherProps) {
  return (
    <div className="flex items-center gap-1 p-1 rounded-md bg-muted" data-testid="mode-switcher">
      <button
        onClick={() => onModeChange("career")}
        data-testid="button-mode-career"
        className={`
          flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all duration-200
          ${mode === "career"
            ? "bg-background text-foreground shadow-sm"
            : "text-muted-foreground"
          }
        `}
      >
        <Briefcase className="w-4 h-4" />
        <span className="hidden sm:inline">커리어 아틀라스</span>
        <span className="sm:hidden">커리어</span>
        <span className="hidden md:inline text-xs text-muted-foreground">(취업/심리 상담)</span>
      </button>
      <button
        onClick={() => onModeChange("brand")}
        data-testid="button-mode-brand"
        className={`
          flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all duration-200
          ${mode === "brand"
            ? "bg-background text-foreground shadow-sm"
            : "text-muted-foreground"
          }
        `}
      >
        <Mountain className="w-4 h-4" />
        <span className="hidden sm:inline">브랜드 아틀라스</span>
        <span className="sm:hidden">브랜드</span>
        <span className="hidden md:inline text-xs text-muted-foreground">(세일즈/CS)</span>
      </button>
    </div>
  );
}
