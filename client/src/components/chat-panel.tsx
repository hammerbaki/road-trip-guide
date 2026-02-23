import { useState, useRef, useEffect } from "react";
import { type ChatMessage, type AgentMode, type Persona } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Send, Bot, User, Loader2, RotateCcw, MessageSquare } from "lucide-react";

interface ChatPanelProps {
  mode: AgentMode;
  persona: Persona | null;
  messages: ChatMessage[];
  isLoading: boolean;
  onSendMessage: (message: string) => void;
  onReset: () => void;
}

export function ChatPanel({ mode, persona, messages, isLoading, onSendMessage, onReset }: ChatPanelProps) {
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const handleSend = () => {
    if (!input.trim() || isLoading) return;
    onSendMessage(input.trim());
    setInput("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const modeLabel = mode === "brand" ? "브랜드 아틀라스" : "커리어 아틀라스";
  const modeColor = mode === "brand" ? "text-chart-1" : "text-chart-4";

  return (
    <div className="flex flex-col h-full" data-testid="chat-panel">
      <div className="flex items-center justify-between gap-2 p-4 border-b">
        <div className="flex items-center gap-2 min-w-0">
          <MessageSquare className={`w-5 h-5 shrink-0 ${modeColor}`} />
          <div className="min-w-0">
            <h2 className="text-sm font-semibold truncate">{modeLabel} 시뮬레이션</h2>
            {persona && (
              <p className="text-xs text-muted-foreground truncate">{persona.name} - {persona.description}</p>
            )}
          </div>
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
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full min-h-[300px] text-center gap-3">
            <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center">
              <Bot className={`w-7 h-7 ${modeColor}`} />
            </div>
            <div>
              <h3 className="font-medium text-sm">시뮬레이션을 시작하세요</h3>
              <p className="text-xs text-muted-foreground mt-1 max-w-[260px]">
                {persona
                  ? `"${persona.name}" 페르소나로 대화를 시작합니다.`
                  : "먼저 페르소나를 선택해주세요."}
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : ""}`}
                data-testid={`chat-message-${msg.id}`}
              >
                <div className={`
                  w-8 h-8 rounded-full flex items-center justify-center shrink-0
                  ${msg.role === "user" ? "bg-primary/10" : "bg-muted"}
                `}>
                  {msg.role === "user" ? (
                    <User className="w-4 h-4 text-primary" />
                  ) : (
                    <Bot className={`w-4 h-4 ${modeColor}`} />
                  )}
                </div>
                <div className={`
                  max-w-[80%] rounded-md px-3 py-2 text-sm leading-relaxed
                  ${msg.role === "user"
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted"
                  }
                `}>
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center shrink-0">
                  <Bot className={`w-4 h-4 ${modeColor}`} />
                </div>
                <div className="bg-muted rounded-md px-3 py-2">
                  <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      <div className="p-4 border-t">
        <div className="flex gap-2">
          <Textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={persona ? "메시지를 입력하세요..." : "먼저 페르소나를 선택해주세요"}
            disabled={!persona || isLoading}
            className="resize-none min-h-[44px] max-h-[120px] text-sm"
            rows={1}
            data-testid="input-chat-message"
          />
          <Button
            size="icon"
            onClick={handleSend}
            disabled={!input.trim() || !persona || isLoading}
            data-testid="button-send-message"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
