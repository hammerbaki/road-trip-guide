import { useRef, useEffect, useState, useCallback } from "react";
import { type AgentMode, type BrandType, type ChatMode, type Persona } from "@shared/schema";
import { PersonaSelector } from "@/components/persona-selector";
import { Button } from "@/components/ui/button";
import { Bot, User, Loader2, RotateCcw, Play, SkipForward, Send, MessageSquareText, Mic } from "lucide-react";
import { useTypewriter } from "@/hooks/use-typewriter";
import { useSpeechRecognition } from "@/hooks/use-speech-recognition";
import { cleanMarkdown } from "@/lib/text-cleaner";
import { renderSimpleMarkdown } from "@/lib/render-markdown";
import { formatPlainToMarkdown } from "@/lib/format-plain-to-markdown";
import brandLogo from "@assets/blackyak_trimmed.png";
import kleannaraLogo from "@assets/kleannara_logo_trimmed.png";
import kaimLogo from "@assets/image_1771836807892.png";
import careerLogo from "@assets/image_1771809784332.png";

export type VoiceMode = "text" | "voice";

export interface SimMessage {
  id: string;
  role: "client" | "atlas";
  content: string;
  timestamp: number;
  fadeIn?: boolean;
  audioLoading?: boolean;
  audioReady?: boolean;
}

function BouncingDots({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-2 py-3" data-testid="typing-indicator">
      <div className="flex items-center gap-1">
        <span className="w-2 h-2 rounded-full bg-muted-foreground/50 animate-bounce [animation-delay:0ms]" />
        <span className="w-2 h-2 rounded-full bg-muted-foreground/50 animate-bounce [animation-delay:150ms]" />
        <span className="w-2 h-2 rounded-full bg-muted-foreground/50 animate-bounce [animation-delay:300ms]" />
      </div>
      <span className="text-xs text-muted-foreground">{label}</span>
    </div>
  );
}

function TypewriterBubble({
  text,
  className,
  onComplete,
  onSkip,
}: {
  text: string;
  className: string;
  onComplete?: () => void;
  onSkip?: () => void;
}) {
  const { displayText, isTyping, skipToEnd } = useTypewriter(text, true, {
    speed: 8,
    chunkSize: 3,
    onComplete,
  });

  const handleClick = () => {
    if (isTyping) {
      skipToEnd();
      onSkip?.();
    }
  };

  return (
    <div
      className={`${className} ${isTyping ? "cursor-pointer" : ""}`}
      onClick={handleClick}
      data-testid="typewriter-bubble"
    >
      <p className="whitespace-pre-wrap break-words [word-break:keep-all]">
        {displayText}
        {isTyping && (
          <span className="inline-block w-0.5 h-4 bg-current animate-pulse ml-0.5 align-text-bottom" />
        )}
      </p>
    </div>
  );
}

interface ChatPanelProps {
  mode: AgentMode;
  brand: BrandType;
  chatMode: ChatMode;
  persona: Persona | null;
  personaId: string | null;
  messages: SimMessage[];
  isLoading: boolean;
  isTyping: boolean;
  isAudioPlaying: boolean;
  typingMessageId: string | null;
  viewingSession: boolean;
  voiceMode: VoiceMode;
  onChatModeChange: (chatMode: ChatMode) => void;
  onPersonaChange: (personaId: string, randomPrompt?: string) => void;
  onStartSimulation: () => void;
  onNextTurn: () => void;
  onSendManualMessage: (text: string) => void;
  onReset: () => void;
  onTypingComplete: (messageId: string) => void;
  onVoiceModeChange: (mode: VoiceMode) => void;
  onStopAudio: () => void;
  isAudioPaused?: boolean;
  onPauseAudio?: () => void;
  onResumeAudio?: () => void;
  pendingPrompt?: string | null;
  onPendingPromptConsumed?: () => void;
  micDisabled?: boolean;
  onStartDemo?: () => void;
  onNextDemoTurn?: () => void;
  demoFinished?: boolean;
}

export function ChatPanel({
  mode, brand, chatMode, persona, personaId, messages, isLoading, isTyping, isAudioPlaying, typingMessageId,
  viewingSession, voiceMode, onChatModeChange, onPersonaChange, onStartSimulation, onNextTurn, onSendManualMessage, onReset, onTypingComplete, onVoiceModeChange, onStopAudio,
  isAudioPaused, onPauseAudio, onResumeAudio,
  pendingPrompt, onPendingPromptConsumed, micDisabled,
  onStartDemo, onNextDemoTurn, demoFinished,
}: ChatPanelProps) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [inputText, setInputText] = useState("");

  useEffect(() => {
    if (pendingPrompt) {
      setInputText(pendingPrompt);
      onPendingPromptConsumed?.();
    }
  }, [pendingPrompt, onPendingPromptConsumed]);

  const handleSttResult = useCallback((text: string) => {
    if (text.trim()) {
      onSendManualMessage(text.trim());
    }
  }, [onSendManualMessage]);

  const {
    isListening,
    transcript,
    interimTranscript,
    error: sttError,
    isSupported: isSttSupported,
    startListening,
    stopAndSend,
    cancelListening,
  } = useSpeechRecognition("ko-KR", handleSttResult);

  useEffect(() => {
    if (micDisabled && isListening) {
      cancelListening();
    }
  }, [micDisabled, isListening, cancelListening]);

  useEffect(() => {
    const container = messagesContainerRef.current;
    if (container) {
      requestAnimationFrame(() => {
        container.scrollTo({ top: container.scrollHeight, behavior: "smooth" });
      });
    }
  }, [messages, isLoading, isTyping]);

  const getModeLabel = () => {
    if (mode === "career") return "커리어 아틀라스";
    return brand === "kaim" ? "대한내과학회 아틀라스" : brand === "kleannara" ? "깨끗한나라 아틀라스" : "브랜드 아틀라스";
  };

  const modeLabel = getModeLabel();
  const modeColor = mode === "brand" ? "text-chart-1" : "text-chart-4";
  const modeBg = mode === "brand" ? "bg-chart-1/10" : "bg-chart-4/10";

  const hasMessages = messages.length > 0;
  const isAgentSpeaking = isAudioPlaying && voiceMode === "voice";
  const isBusy = isLoading || isTyping || isAgentSpeaking;

  const getLogo = () => {
    if (mode === "career") return careerLogo;
    if (mode === "clevel") return kleannaraLogo;
    if (mode === "brand" && brand === "kleannara") return kleannaraLogo;
    if (mode === "brand" && brand === "kaim") return kaimLogo;
    return brandLogo;
  };

  const handleSend = () => {
    const trimmed = inputText.trim();
    if (!trimmed || isLoading || isTyping) return;
    if (isAgentSpeaking) {
      onStopAudio();
    }
    onSendManualMessage(trimmed);
    setInputText("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleMicClick = () => {
    if (isListening) {
      stopAndSend();
      return;
    }
    if (micDisabled && !isAudioPlaying) return;
    if (isLoading || isTyping) return;
    if (isAudioPlaying) {
      onStopAudio();
    }
    startListening();
  };

  const getClientLabel = () => {
    if (chatMode === "manual") return "나 (직접 상담)";
    if (chatMode === "demo") return "회장실";
    return mode === "clevel" ? "회장실" : "AI 고객";
  };

  const getEmptyStateContent = () => {
    if (chatMode === "demo") {
      return {
        title: "시뮬레이션 및 트레이닝",
        description: "대화 시나리오를 재생합니다. 아래 시작 버튼을 클릭하세요.",
      };
    }
    if (chatMode === "manual") {
      return {
        title: "직접 상담 모드",
        description: "아틀라스 AI 상담사가 곧 인사를 건넵니다. 잠시만 기다려주세요.",
      };
    }
    return {
      title: "AI 자동 시뮬레이션",
      description: persona
        ? `"${persona.name}" 페르소나로 AI 고객과 AI 상담사의 자동 대화를 시작합니다. 아래 버튼을 클릭하세요.`
        : "먼저 페르소나를 선택해주세요.",
    };
  };

  const emptyState = getEmptyStateContent();

  const renderMessageContent = (msg: SimMessage) => {
    const bubbleClass = `rounded-md px-3 py-2 text-sm leading-relaxed ${
      msg.role === "client" ? "bg-muted" : "bg-[#749a2b] text-white"
    }`;

    if (typingMessageId === msg.id) {
      return (
        <TypewriterBubble
          text={cleanMarkdown(msg.content)}
          className={bubbleClass}
          onComplete={() => onTypingComplete(msg.id)}
        />
      );
    }

    const fadeClass = msg.fadeIn ? "animate-in fade-in duration-300" : "";
    const displayContent = msg.role === "atlas" ? formatPlainToMarkdown(msg.content) : msg.content;

    return (
      <div className={`${bubbleClass} ${fadeClass}`}>
        <div className="whitespace-pre-wrap break-words [word-break:keep-all]">{renderSimpleMarkdown(displayContent)}</div>
      </div>
    );
  };

  const renderManualInput = () => {
    if (voiceMode === "voice" && chatMode === "manual") {
      return (
        <div className="py-4 px-4">
          <div className="flex flex-col items-center gap-3">
            {isListening && transcript && (
              <div
                className="w-full max-w-md rounded-lg border bg-muted/50 px-4 py-3 text-sm leading-relaxed min-h-[2.5rem] max-h-[6rem] overflow-y-auto"
                data-testid="stt-interim-text"
              >
                <p className="whitespace-pre-wrap">
                  {(() => {
                    const finalPart = interimTranscript && transcript.endsWith(interimTranscript)
                      ? transcript.slice(0, transcript.length - interimTranscript.length).trim()
                      : transcript;
                    return (
                      <>
                        <span className="text-foreground">{finalPart}</span>
                        {interimTranscript && (
                          <span className="text-muted-foreground/70 italic"> {interimTranscript}</span>
                        )}
                      </>
                    );
                  })()}
                  <span className="inline-block w-0.5 h-4 bg-red-500 animate-pulse ml-0.5 align-text-bottom" />
                </p>
              </div>
            )}
            <div className="flex items-center gap-4">
              <button
                onClick={handleMicClick}
                disabled={isLoading && !isListening}
                data-testid="button-mic-record"
                className="relative w-20 h-20 rounded-full flex items-center justify-center transition-all duration-300 bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-600/30 hover:scale-105 cursor-pointer"
              >
                {isListening ? (
                  <Send className="w-8 h-8" />
                ) : (
                  <Mic className="w-8 h-8" />
                )}
                {isListening && (
                  <>
                    <span className="absolute inset-0 rounded-full border-2 border-red-400 animate-ping opacity-40" />
                    <span className="absolute inset-[-6px] rounded-full border-2 border-red-300 animate-pulse opacity-30" />
                  </>
                )}
                {isAgentSpeaking && !isListening && (
                  <span className="absolute inset-[-4px] rounded-full border-2 border-amber-400 animate-pulse opacity-40" />
                )}
              </button>
            </div>
            <div className="text-center min-h-[1.5rem]">
              {isListening ? (
                <span className="text-sm text-red-500 font-medium" data-testid="stt-listening-indicator">
                  녹음 중... (다시 누르면 전송)
                </span>
              ) : isAgentSpeaking ? (
                <span className="text-sm text-amber-500 font-medium" data-testid="text-agent-speaking">
                  상담사가 말하는 중... (눌러서 끊기)
                </span>
              ) : (isLoading || isTyping) ? (
                <span className="text-sm text-muted-foreground">응답 대기 중...</span>
              ) : (
                <span className="text-sm text-muted-foreground">🎤 마이크를 눌러서 말씀하세요</span>
              )}
            </div>
            {sttError && (
              <p className="text-xs text-destructive text-center max-w-[280px]" data-testid="text-stt-error">
                {sttError}
              </p>
            )}
          </div>
        </div>
      );
    }

    return (
      <div className="p-2 sm:p-4">
        <div className="flex items-center gap-2">
          <input
            ref={inputRef}
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="메시지를 입력하세요..."
            disabled={isLoading || isTyping}
            className="flex-1 px-3 py-2 text-sm rounded-md border bg-background focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50"
            data-testid="input-manual-message"
          />
          <Button
            onClick={handleSend}
            disabled={!inputText.trim() || isLoading || isTyping}
            size="icon"
            className="bg-[#1d3558]"
            data-testid="button-send-manual"
          >
            {(isLoading || isTyping) ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </Button>
        </div>
      </div>
    );
  };

  const isClevelMode = mode === "clevel";

  return (
    <div className={`flex flex-col h-full ${isClevelMode ? "exec-bg" : ""}`} data-testid="chat-panel">
      <div className={`flex items-center justify-between gap-1 sm:gap-2 px-2 sm:px-4 shrink-0 ${isClevelMode ? "h-auto min-h-[52px] sm:h-[60px] py-1.5 sm:py-0 exec-border-subtle border-b" : "h-auto min-h-[50px] sm:h-[57px] py-1.5 sm:py-0 border-b"}`}>
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 overflow-x-auto">
          <img
            src={getLogo()}
            alt={modeLabel}
            className={`h-7 sm:h-10 w-auto shrink-0 object-contain ${mode === "brand" && brand !== "kleannara" && brand !== "kaim" ? "dark:invert" : ""}`}
            data-testid="img-mode-logo"
          />
          <div className={`flex items-center gap-0.5 sm:gap-1 p-0.5 rounded-md shrink-0 ${isClevelMode ? "exec-switcher-bg" : "bg-muted"}`} data-testid="chat-mode-switcher">
            {isClevelMode && (
              <button
                onClick={() => onChatModeChange("demo")}
                data-testid="button-chat-mode-demo"
                className={`
                  px-1.5 sm:px-3 py-1 sm:py-1.5 rounded text-[10px] sm:text-xs font-medium transition-all duration-200 whitespace-nowrap
                  ${chatMode === "demo"
                    ? "exec-switcher-active shadow-sm"
                    : "exec-switcher-inactive opacity-60 hover:opacity-100"
                  }
                `}
              >정무감각 AI</button>
            )}
            <button
              onClick={() => onChatModeChange("auto")}
              data-testid="button-chat-mode-auto"
              className={`
                px-1.5 sm:px-3 py-1 sm:py-1.5 rounded text-[10px] sm:text-xs font-medium transition-all duration-200 whitespace-nowrap
                ${chatMode === "auto"
                  ? isClevelMode ? "exec-switcher-active shadow-sm" : "bg-background text-foreground shadow-sm"
                  : isClevelMode ? "exec-switcher-inactive opacity-60 hover:opacity-100" : "text-muted-foreground hover:text-foreground"
                }
              `}
            >AI 훈련실</button>
            <button
              onClick={() => onChatModeChange("manual")}
              data-testid="button-chat-mode-manual"
              className={`
                px-1.5 sm:px-3 py-1 sm:py-1.5 rounded text-[10px] sm:text-xs font-medium transition-all duration-200 whitespace-nowrap
                ${chatMode === "manual"
                  ? isClevelMode ? "exec-switcher-active shadow-sm" : "bg-background text-foreground shadow-sm"
                  : isClevelMode ? "exec-switcher-inactive opacity-60 hover:opacity-100" : "text-muted-foreground hover:text-foreground"
                }
              `}
            >직접 질의</button>
          </div>
        </div>
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          <div className={`flex items-center gap-0.5 p-0.5 rounded-md ${isClevelMode ? "exec-switcher-bg" : "bg-muted"}`} data-testid="voice-mode-switcher">
            <button
              onClick={() => onVoiceModeChange("text")}
              data-testid="button-voice-mode-text"
              className={`
                flex items-center gap-0.5 sm:gap-1 px-1.5 sm:px-2 py-1 rounded text-[10px] sm:text-[11px] font-medium transition-all duration-200 whitespace-nowrap
                ${voiceMode === "text"
                  ? "bg-[#1d3558] text-white shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
                }
              `}
            >
              <MessageSquareText className="w-3 h-3" />
              <span className="hidden sm:inline">텍스트</span>
            </button>
            <button
              onClick={() => onVoiceModeChange("voice")}
              data-testid="button-voice-mode-voice"
              className={`
                flex items-center gap-0.5 sm:gap-1 px-1.5 sm:px-2 py-1 rounded text-[10px] sm:text-[11px] font-medium transition-all duration-200 whitespace-nowrap
                ${voiceMode === "voice"
                  ? "bg-[#1d3558] text-white shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
                }
              `}
            >
              <Mic className="w-3 h-3" />
              <span className="hidden sm:inline">음성</span>
            </button>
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
      </div>
      <div ref={messagesContainerRef} className="flex-1 overflow-y-auto p-2 sm:p-4">
        {messages.length === 0 && !isLoading && !isTyping ? (
          <div className="flex flex-col items-center justify-center h-full min-h-[200px] sm:min-h-[300px] text-center gap-3">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-muted flex items-center justify-center">
              <Bot className={`w-6 h-6 sm:w-7 sm:h-7 ${modeColor}`} />
            </div>
            <div>
              <h3 className="font-medium text-xs sm:text-sm">{emptyState.title}</h3>
              <p className="text-[11px] sm:text-xs text-muted-foreground mt-1 max-w-[280px]">
                {emptyState.description}
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-2 sm:gap-3 ${msg.role === "client" ? "" : "flex-row-reverse"}`}
                data-testid={`chat-message-${msg.id}`}
              >
                <div className={`
                  w-6 h-6 sm:w-8 sm:h-8 rounded-full flex items-center justify-center shrink-0
                  ${msg.role === "client" ? "bg-destructive/10" : "bg-[#749a2b]/10"}
                `}>
                  {msg.role === "client" ? (
                    <User className="w-3 h-3 sm:w-4 sm:h-4 text-destructive" />
                  ) : (
                    <Bot className="w-3 h-3 sm:w-4 sm:h-4 text-[#749a2b]" />
                  )}
                </div>
                <div className="max-w-[85%] sm:max-w-[80%]">
                  <span className={`text-xs font-bold uppercase tracking-wider mb-1 block ${
                    msg.role === "client" ? "text-destructive/70" : "text-[#749a2b] opacity-70 text-right"
                  }`}>
                    {msg.role === "client" ? getClientLabel() : "아틀라스"}
                  </span>
                  {renderMessageContent(msg)}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-center">
                <BouncingDots label={voiceMode === "voice" ? "AI 응답 및 음성 생성 중..." : "AI 응답 생성 중..."} />
              </div>
            )}
            <div ref={bottomRef} />
          </div>
        )}
      </div>
      <div className={mode === "clevel" ? "" : "border-t"}>
        {chatMode === "demo" ? (
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 px-2 sm:px-4 py-2 sm:py-2.5 border-t exec-border-subtle" data-testid="demo-control-bar">
            {!hasMessages && (
              <div className="flex flex-wrap gap-1.5 sm:gap-2" data-testid="demo-persona-selector">
                {["clevel-1", "clevel-2", "clevel-3", "clevel-4"].map((id) => {
                  const labels: Record<string, string> = {
                    "clevel-1": "정부 정책 대응",
                    "clevel-2": "AI 전사 전략",
                    "clevel-3": "조직 문화 혁신",
                    "clevel-4": "ESG 딜레마",
                  };
                  const isActive = id === "clevel-1";
                  return (
                    <button
                      key={id}
                      className={`exec-chip ${isActive ? "exec-chip-active" : "opacity-40 cursor-default"}`}
                      onClick={isActive ? undefined : undefined}
                      disabled={!isActive}
                      data-testid={`demo-persona-${id}`}
                    >
                      {labels[id]}
                    </button>
                  );
                })}
              </div>
            )}
            <div className="shrink-0 ml-auto flex items-center gap-2">
              {hasMessages && (isAudioPlaying || isAudioPaused) && (
                <button
                  onClick={isAudioPaused ? onResumeAudio : onPauseAudio}
                  className="text-[12px] px-3 py-1.5 rounded-md border transition-colors exec-border-subtle hover:bg-[hsl(var(--exec-surface))]"
                  style={{ color: "hsl(var(--exec-text-primary))" }}
                  data-testid="button-demo-pause-resume"
                >
                  {isAudioPaused ? "계속 듣기" : "일시정지"}
                </button>
              )}
              {hasMessages && (
                <button
                  onClick={onReset}
                  className="text-[12px] px-3 py-1.5 rounded-md border transition-colors exec-border-subtle hover:bg-[hsl(var(--exec-surface))]"
                  style={{ color: "hsl(var(--exec-text-muted))" }}
                  data-testid="button-demo-reset"
                >
                  초기화
                </button>
              )}
              {!hasMessages ? (
                <button
                  onClick={onStartDemo}
                  disabled={isBusy || isAgentSpeaking}
                  className="exec-btn-primary flex items-center gap-1.5 text-[13px] px-4 py-2"
                  data-testid="button-start-demo"
                >
                  {isLoading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Play className="w-3.5 h-3.5" />
                  )}
                  시작
                </button>
              ) : !demoFinished ? (
                <button
                  onClick={onNextDemoTurn}
                  disabled={isBusy || isAgentSpeaking}
                  className="exec-btn-primary flex items-center gap-1.5 text-[13px] px-4 py-2"
                  data-testid="button-next-demo-turn"
                >
                  {isLoading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : isAgentSpeaking ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <SkipForward className="w-3.5 h-3.5" />
                  )}
                  {isAgentSpeaking ? "재생 중" : "다음"}
                </button>
              ) : (
                <span className="text-[12px] exec-text-muted">완료</span>
              )}
            </div>
          </div>
        ) : chatMode === "auto" ? (
          mode === "clevel" ? (
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 px-2 sm:px-4 py-2 sm:py-2.5 border-t exec-border-subtle" data-testid="auto-control-bar">
              {!viewingSession && (
                <PersonaSelector
                  mode={mode}
                  brand={brand}
                  selectedPersonaId={personaId}
                  onPersonaChange={onPersonaChange}
                />
              )}
              <div className="shrink-0 ml-auto flex items-center gap-2">
                {hasMessages && (isAudioPlaying || isAudioPaused) && (
                  <button
                    onClick={isAudioPaused ? onResumeAudio : onPauseAudio}
                    className="text-[12px] px-3 py-1.5 rounded-md border transition-colors exec-border-subtle hover:bg-[hsl(var(--exec-surface))]"
                    style={{ color: "hsl(var(--exec-text-primary))" }}
                    data-testid="button-pause-resume"
                  >
                    {isAudioPaused ? "계속 듣기" : "일시정지"}
                  </button>
                )}
                {hasMessages && (
                  <button
                    onClick={onReset}
                    className="text-[12px] px-3 py-1.5 rounded-md border transition-colors exec-border-subtle hover:bg-[hsl(var(--exec-surface))]"
                    style={{ color: "hsl(var(--exec-text-muted))" }}
                    data-testid="button-reset-simulation"
                  >
                    초기화
                  </button>
                )}
                {!hasMessages ? (
                  <button
                    onClick={onStartSimulation}
                    disabled={!persona || isBusy || isAgentSpeaking}
                    className="exec-btn-primary flex items-center gap-1.5 text-[13px] px-4 py-2"
                    data-testid="button-start-simulation"
                  >
                    {isLoading ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Play className="w-3.5 h-3.5" />
                    )}
                    시작
                  </button>
                ) : (
                  <button
                    onClick={onNextTurn}
                    disabled={!persona || isBusy || isAgentSpeaking}
                    className="exec-btn-primary flex items-center gap-1.5 text-[13px] px-4 py-2"
                    data-testid="button-next-turn"
                  >
                    {isLoading ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : isAgentSpeaking ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <SkipForward className="w-3.5 h-3.5" />
                    )}
                    {isAgentSpeaking ? "재생 중" : "다음 턴"}
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3 px-4 py-3 bg-muted/40 border-b" data-testid="auto-control-bar">
              {!viewingSession && (
                <PersonaSelector
                  mode={mode}
                  brand={brand}
                  selectedPersonaId={personaId}
                  onPersonaChange={onPersonaChange}
                />
              )}
              <div className="shrink-0">
                {!hasMessages ? (
                  <Button
                    onClick={onStartSimulation}
                    disabled={!persona || isBusy || isAgentSpeaking}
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
                    disabled={!persona || isBusy || isAgentSpeaking}
                    className="gap-2"
                    data-testid="button-next-turn"
                  >
                    {isLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : isAgentSpeaking ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <SkipForward className="w-4 h-4" />
                    )}
                    {isAgentSpeaking ? "음성 재생 중..." : "다음 턴 진행"}
                  </Button>
                )}
              </div>
            </div>
          )
        ) : (
          renderManualInput()
        )}
      </div>
      <p className="text-[8px] sm:text-[10px] text-gray-400 dark:text-gray-600 text-center py-1 sm:py-1.5 px-2 sm:px-4" data-testid="text-footer-notice">
        ※ 본 시스템의 모든 상담 결과와 평가는 AI 응답 품질 개선을 위한 제한적 학습 데이터로만 안전하게 활용됩니다.
      </p>
    </div>
  );
}
