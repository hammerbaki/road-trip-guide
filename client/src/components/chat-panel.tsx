import { useRef, useEffect } from "react";
import { type AgentMode, type BrandType, type Persona } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Bot, User, Loader2, RotateCcw, MessageSquare, Play, SkipForward } from "lucide-react";
import brandLogo from "@assets/blackyak_trimmed.png";
import careerLogo from "@assets/image_1771809784332.png";

export interface SimMessage {
  id: string;
  role: "client" | "atlas";
  content: string;
  timestamp: number;
}

interface ChatPanelProps {
  mode: AgentMode;
  brand: BrandType;
  persona: Persona | null;
  messages: SimMessage[];
  isLoading: boolean;
  onStartSimulation: () => void;
  onNextTurn: () => void;
  onReset: () => void;
}

export function ChatPanel({ mode, brand, persona, messages, isLoading, onStartSimulation, onNextTurn, onReset }: ChatPanelProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const getModeLabel = () => {
    if (mode === "career") return "커리어 아틀라스";
    return brand === "kleannara" ? "깨끗한나라 아틀라스" : "브랜드 아틀라스";
  };

  const modeLabel = getModeLabel();
  const modeColor = mode === "brand" ? "text-chart-1" : "text-chart-4";
  const modeBg = mode === "brand" ? "bg-chart-1/10" : "bg-chart-4/10";

  const hasMessages = messages.length > 0;

  const getLogo = () => {
    if (mode === "career") return careerLogo;
    return brandLogo;
  };

  return (
    <div className="flex flex-col h-full" data-testid="chat-panel">
      <div className="flex items-center justify-between gap-2 p-4 border-b">
        <div className="flex items-center gap-2 min-w-0">
          {mode === "brand" && brand === "kleannara" ? (
            <span className="text-lg font-bold text-green-700 dark:text-green-400 shrink-0" data-testid="img-mode-logo">깨끗한나라</span>
          ) : (
            <img
              src={getLogo()}
              alt={modeLabel}
              className={`h-10 w-auto shrink-0 object-contain ${mode === "brand" ? "dark:invert" : ""}`}
              data-testid="img-mode-logo"
            />
          )}
          {persona && (
            <p className="text-xs text-muted-foreground truncate">{persona.name} - {persona.description}</p>
          )}
        </div>
        <Button
          size="icon"
          variant="ghost"
          onClick={onReset}
          data-testid="button-reset-chat"
        >
          <RotateCcw className="w-4 h-4" />
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {messages.length === 0 && !isLoading ? (
          <div className="flex flex-col items-center justify-center h-full min-h-[300px] text-center gap-3">
            <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center">
              <Bot className={`w-7 h-7 ${modeColor}`} />
            </div>
            <div>
              <h3 className="font-medium text-sm">AI 자동 시뮬레이션</h3>
              <p className="text-xs text-muted-foreground mt-1 max-w-[280px]">
                {persona
                  ? `"${persona.name}" 페르소나로 AI 고객과 AI 상담사의 자동 대화를 시작합니다. 아래 버튼을 클릭하세요.`
                  : "먼저 페르소나를 선택해주세요."}
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 ${msg.role === "client" ? "" : "flex-row-reverse"}`}
                data-testid={`chat-message-${msg.id}`}
              >
                <div className={`
                  w-8 h-8 rounded-full flex items-center justify-center shrink-0
                  ${msg.role === "client" ? "bg-destructive/10" : modeBg}
                `}>
                  {msg.role === "client" ? (
                    <User className="w-4 h-4 text-destructive" />
                  ) : (
                    <Bot className={`w-4 h-4 ${modeColor}`} />
                  )}
                </div>
                <div className="max-w-[80%]">
                  <span className={`text-[10px] font-medium uppercase tracking-wider mb-1 block ${
                    msg.role === "client" ? "text-destructive/70" : `${modeColor} opacity-70 text-right`
                  }`}>
                    {msg.role === "client" ? "AI 고객" : "아틀라스"}
                  </span>
                  <div className={`
                    rounded-md px-3 py-2 text-sm leading-relaxed
                    ${msg.role === "client"
                      ? "bg-muted"
                      : "bg-primary text-primary-foreground"
                    }
                  `}>
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                  </div>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex items-center gap-2 justify-center py-3">
                <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
                <span className="text-xs text-muted-foreground">AI 에이전트 대화 생성 중...</span>
              </div>
            )}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      <div className="p-4 border-t">
        <div className="flex items-center justify-center gap-3">
          {!hasMessages ? (
            <Button
              onClick={onStartSimulation}
              disabled={!persona || isLoading}
              className="gap-2"
              data-testid="button-start-simulation"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Play className="w-4 h-4" />
              )}
              시뮬레이션 시작
            </Button>
          ) : (
            <Button
              onClick={onNextTurn}
              disabled={!persona || isLoading}
              className="gap-2"
              data-testid="button-next-turn"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <SkipForward className="w-4 h-4" />
              )}
              다음 턴 진행
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
