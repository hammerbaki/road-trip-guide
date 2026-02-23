import { useState, useCallback, useEffect, useRef } from "react";
import { type AgentMode, type BrandType, type ChatMode, type EvaluationResult, type Persona, blackyakPersonas, kleannaraPersonas, careerPersonas } from "@shared/schema";
import { ModeSwitcher } from "@/components/mode-switcher";
import { BrandSelector } from "@/components/brand-selector";
import { PersonaSelector } from "@/components/persona-selector";
import { ChatPanel, type SimMessage } from "@/components/chat-panel";
import { EvaluationDashboard } from "@/components/evaluation-dashboard";
import { ThemeToggle } from "@/components/theme-toggle";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function Dashboard() {
  const [mode, setMode] = useState<AgentMode>("career");
  const [brand, setBrand] = useState<BrandType>("blackyak");
  const [chatMode, setChatMode] = useState<ChatMode>("auto");
  const [personaId, setPersonaId] = useState<string | null>(null);
  const [messages, setMessages] = useState<SimMessage[]>([]);
  const [evaluation, setEvaluation] = useState<EvaluationResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [typingMessageId, setTypingMessageId] = useState<string | null>(null);
  const [pendingChainMsg, setPendingChainMsg] = useState<SimMessage | null>(null);
  const greetingFetchedRef = useRef(false);
  const { toast } = useToast();

  const allPersonas = [...blackyakPersonas, ...kleannaraPersonas, ...careerPersonas];
  const currentPersona: Persona | null = personaId
    ? allPersonas.find((p) => p.id === personaId) || null
    : null;

  const handleModeChange = useCallback((newMode: AgentMode) => {
    setMode(newMode);
    setPersonaId(null);
    setMessages([]);
    setEvaluation(null);
    setIsTyping(false);
    setTypingMessageId(null);
    setPendingChainMsg(null);
    greetingFetchedRef.current = false;
  }, []);

  const handleBrandChange = useCallback((newBrand: BrandType) => {
    setBrand(newBrand);
    setPersonaId(null);
    setMessages([]);
    setEvaluation(null);
    setIsTyping(false);
    setTypingMessageId(null);
    setPendingChainMsg(null);
    greetingFetchedRef.current = false;
  }, []);

  const handlePersonaChange = useCallback((newPersonaId: string) => {
    setPersonaId(newPersonaId);
    setMessages([]);
    setEvaluation(null);
    setIsTyping(false);
    setTypingMessageId(null);
    setPendingChainMsg(null);
    greetingFetchedRef.current = false;
  }, []);

  const handleChatModeChange = useCallback((newChatMode: ChatMode) => {
    setChatMode(newChatMode);
    setMessages([]);
    setEvaluation(null);
    setIsTyping(false);
    setTypingMessageId(null);
    setPendingChainMsg(null);
    greetingFetchedRef.current = false;
  }, []);

  const fetchGreeting = useCallback(async (currentMode: AgentMode, currentBrand: BrandType) => {
    const res = await apiRequest("POST", "/api/chat/turn", {
      mode: currentMode,
      brand: currentMode === "brand" ? currentBrand : "blackyak",
      conversationHistory: [],
    });
    const data = await res.json();
    return data.atlas_message as string;
  }, []);

  useEffect(() => {
    if (chatMode !== "manual") return;
    if (greetingFetchedRef.current) return;
    if (messages.length > 0) return;

    greetingFetchedRef.current = true;

    const loadGreeting = async () => {
      setIsLoading(true);
      try {
        const greetingText = await fetchGreeting(mode, brand);
        const now = Date.now();
        const greetingMsg: SimMessage = {
          id: `${now}-atlas`,
          role: "atlas",
          content: greetingText,
          timestamp: now,
        };
        setMessages([greetingMsg]);
        setTypingMessageId(greetingMsg.id);
        setIsTyping(true);
      } catch (error: any) {
        toast({
          title: "오류 발생",
          description: error.message || "인사말을 불러오지 못했습니다.",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };

    const timer = setTimeout(loadGreeting, 800);
    return () => clearTimeout(timer);
  }, [chatMode, mode, brand, messages.length, fetchGreeting, toast]);

  const handleTypingComplete = useCallback((_messageId: string) => {
    setTypingMessageId(null);
    setIsTyping(false);
  }, []);

  useEffect(() => {
    if (!isTyping && !typingMessageId && pendingChainMsg) {
      const msg = pendingChainMsg;
      setPendingChainMsg(null);
      setMessages((prev) => [...prev, msg]);
      setTypingMessageId(msg.id);
      setIsTyping(true);
    }
  }, [isTyping, typingMessageId, pendingChainMsg]);

  const handleStartSimulation = useCallback(async () => {
    if (!personaId) return;

    setIsLoading(true);
    try {
      const greetingText = await fetchGreeting(mode, brand);
      const now = Date.now();
      const greetingMsg: SimMessage = {
        id: `${now}-atlas`,
        role: "atlas",
        content: greetingText,
        timestamp: now,
      };
      setMessages([greetingMsg]);
      setTypingMessageId(greetingMsg.id);
      setIsTyping(true);

      const clientRes = await apiRequest("POST", "/api/chat/turn", {
        mode,
        brand: mode === "brand" ? brand : "blackyak",
        personaId,
        conversationHistory: [{ role: "atlas", content: greetingText }],
      });
      const clientData = await clientRes.json();

      if (clientData.client_message) {
        const clientMsg: SimMessage = {
          id: `${now + 1}-client`,
          role: "client",
          content: clientData.client_message,
          timestamp: now + 1,
        };
        setPendingChainMsg(clientMsg);
      }
    } catch (error: any) {
      toast({
        title: "오류 발생",
        description: error.message || "시뮬레이션 시작 중 오류가 발생했습니다.",
        variant: "destructive",
      });
      setIsTyping(false);
      setTypingMessageId(null);
    } finally {
      setIsLoading(false);
    }
  }, [mode, brand, personaId, fetchGreeting, toast]);

  const handleNextTurn = useCallback(async () => {
    if (!personaId) return;

    setIsLoading(true);
    try {
      const res = await apiRequest("POST", "/api/chat/turn", {
        mode,
        brand: mode === "brand" ? brand : "blackyak",
        personaId,
        conversationHistory: messages.map((m) => ({
          role: m.role,
          content: m.content,
        })),
      });
      const data = await res.json();

      if (!data.atlas_message) {
        throw new Error("서버에서 메시지를 생성하지 못했습니다.");
      }

      const now = Date.now();
      const newMsgs: SimMessage[] = [];

      if (data.client_message) {
        const clientMsg: SimMessage = {
          id: `${now}-client`,
          role: "client",
          content: data.client_message,
          timestamp: now,
        };
        newMsgs.push(clientMsg);
      }

      const atlasMsg: SimMessage = {
        id: `${now}-atlas`,
        role: "atlas",
        content: data.atlas_message,
        timestamp: now + 1,
      };
      newMsgs.push(atlasMsg);

      if (newMsgs.length === 2) {
        const first = newMsgs[0];
        const second = newMsgs[1];
        setMessages((prev) => [...prev, first]);
        setTypingMessageId(first.id);
        setIsTyping(true);
        setPendingChainMsg(second);
      } else {
        const single = newMsgs[0];
        setMessages((prev) => [...prev, single]);
        setTypingMessageId(single.id);
        setIsTyping(true);
      }
    } catch (error: any) {
      toast({
        title: "오류 발생",
        description: error.message || "대화 처리 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [mode, brand, personaId, messages, toast]);

  const handleSendManualMessage = useCallback(async (text: string) => {
    if (isTyping) return;

    const now = Date.now();
    const clientMsg: SimMessage = {
      id: `${now}-client`,
      role: "client",
      content: text,
      timestamp: now,
    };
    const withClient = [...messages, clientMsg];
    setMessages(withClient);
    setIsLoading(true);

    try {
      const res = await apiRequest("POST", "/api/chat/turn", {
        mode,
        brand: mode === "brand" ? brand : "blackyak",
        conversationHistory: withClient.map((m) => ({
          role: m.role,
          content: m.content,
        })),
        user_message: text,
      });

      const data = await res.json();
      if (!data.atlas_message) {
        throw new Error("서버에서 응답을 생성하지 못했습니다.");
      }

      const atlasMsg: SimMessage = {
        id: `${now + 1}-atlas`,
        role: "atlas",
        content: data.atlas_message,
        timestamp: now + 1,
      };
      setMessages((prev) => [...prev, atlasMsg]);
      setTypingMessageId(atlasMsg.id);
      setIsTyping(true);
    } catch (error: any) {
      toast({
        title: "오류 발생",
        description: error.message || "대화 처리 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [mode, brand, messages, isTyping, toast]);

  const handleEvaluate = useCallback(async () => {
    if (messages.length === 0) return;

    setIsEvaluating(true);

    try {
      const res = await apiRequest("POST", "/api/evaluate/session", {
        mode,
        brand: mode === "brand" ? brand : "blackyak",
        personaId: personaId || "manual",
        conversationHistory: messages.map((m) => ({
          role: m.role,
          content: m.content,
        })),
      });

      const data: EvaluationResult = await res.json();
      setEvaluation(data);
    } catch (error: any) {
      toast({
        title: "평가 오류",
        description: error.message || "평가 실행 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    } finally {
      setIsEvaluating(false);
    }
  }, [mode, brand, personaId, messages, toast]);

  const handleReset = useCallback(() => {
    setMessages([]);
    setEvaluation(null);
    setIsTyping(false);
    setTypingMessageId(null);
    setPendingChainMsg(null);
    greetingFetchedRef.current = false;
  }, []);

  return (
    <div className="flex flex-col h-screen bg-background" data-testid="dashboard">
      <header className="flex items-center justify-between gap-3 px-4 py-3 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="flex items-center gap-3 flex-wrap">
          <ModeSwitcher mode={mode} onModeChange={handleModeChange} />
          {mode === "brand" && (
            <BrandSelector brand={brand} onBrandChange={handleBrandChange} />
          )}
          {chatMode === "auto" && (
            <PersonaSelector
              mode={mode}
              brand={brand}
              selectedPersonaId={personaId}
              onPersonaChange={handlePersonaChange}
            />
          )}
        </div>
        <ThemeToggle />
      </header>

      <div className="flex flex-1 overflow-hidden">
        <div className="flex-1 border-r min-w-0 flex flex-col">
          <div className="flex-1 min-h-0">
            <ChatPanel
              mode={mode}
              brand={brand}
              chatMode={chatMode}
              persona={currentPersona}
              messages={messages}
              isLoading={isLoading}
              isTyping={isTyping}
              typingMessageId={typingMessageId}
              onChatModeChange={handleChatModeChange}
              onStartSimulation={handleStartSimulation}
              onNextTurn={handleNextTurn}
              onSendManualMessage={handleSendManualMessage}
              onReset={handleReset}
              onTypingComplete={handleTypingComplete}
            />
          </div>
          <p className="text-xs text-gray-400 dark:text-gray-600 text-center py-2 px-4" data-testid="text-footer-notice">
            ※ 본 시스템의 모든 상담 결과와 평가는 AI 응답 품질 개선을 위한 제한적 학습 데이터로만 안전하게 활용됩니다.
          </p>
        </div>
        <div className="w-[380px] shrink-0 hidden md:block">
          <EvaluationDashboard
            mode={mode}
            evaluation={evaluation}
            isEvaluating={isEvaluating}
            hasMessages={messages.length > 0}
            onEvaluate={handleEvaluate}
          />
        </div>
      </div>
    </div>
  );
}
