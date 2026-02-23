import { type AgentMode } from "@shared/schema";
import { Mountain, Briefcase } from "lucide-react";

interface ModeSwitcherProps {
  mode: AgentMode;
  onModeChange: (mode: AgentMode) => void;
}

export function ModeSwitcher({ mode, onModeChange }: ModeSwitcherProps) {
  return (
    <div className="flex items-center gap-1 p-1 rounded-lg bg-muted" data-testid="mode-switcher">
      <button
        onClick={() => onModeChange("career")}
        data-testid="button-mode-career"
        className={`
          flex items-center gap-3 px-4 py-2.5 rounded-md transition-all duration-200
          ${mode === "career"
            ? "bg-background text-foreground shadow-sm"
            : "text-muted-foreground hover:text-foreground"
          }
        `}
      >
        <Briefcase className="w-4 h-4 shrink-0" />
        <div className="flex flex-col items-start text-left">
          <span className="text-sm font-bold leading-tight">커리어 아틀라스</span>
          <span className={`text-[10px] leading-tight mt-0.5 ${mode === "career" ? "text-muted-foreground" : "text-muted-foreground/70"}`}>
            전화 한 통으로 연결되는 100% 익명 AI 상담사
          </span>
        </div>
      </button>
      <button
        onClick={() => onModeChange("brand")}
        data-testid="button-mode-brand"
        className={`
          flex items-center gap-3 px-4 py-2.5 rounded-md transition-all duration-200
          ${mode === "brand"
            ? "bg-background text-foreground shadow-sm"
            : "text-muted-foreground hover:text-foreground"
          }
        `}
      >
        <Mountain className="w-4 h-4 shrink-0" />
        <div className="flex flex-col items-start text-left">
          <span className="text-sm font-bold leading-tight">브랜드 아틀라스</span>
          <span className={`text-[10px] leading-tight mt-0.5 ${mode === "brand" ? "text-muted-foreground" : "text-muted-foreground/70"}`}>
            브랜드 데이터를 학습해 실시간 응대하는 AI 매니저
          </span>
        </div>
      </button>
    </div>
  );
}
