import { useState, useCallback } from "react";
import { type AgentMode, type EvaluationResult, type Persona, brandPersonas, careerPersonas } from "@shared/schema";
import { ModeSwitcher } from "@/components/mode-switcher";
import { PersonaSelector } from "@/components/persona-selector";
import { ChatPanel, type SimMessage } from "@/components/chat-panel";
import { EvaluationDashboard } from "@/components/evaluation-dashboard";
import { ThemeToggle } from "@/components/theme-toggle";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Zap } from "lucide-react";

export default function Dashboard() {
  const [mode, setMode] = useState<AgentMode>("brand");
  const [personaId, setPersonaId] = useState<string | null>(null);
  const [messages, setMessages] = useState<SimMessage[]>([]);
  const [evaluation, setEvaluation] = useState<EvaluationResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const { toast } = useToast();

  const allPersonas = [...brandPersonas, ...careerPersonas];
  const currentPersona: Persona | null = personaId
    ? allPersonas.find((p) => p.id === personaId) || null
    : null;

  const handleModeChange = useCallback((newMode: AgentMode) => {
    setMode(newMode);
    setPersonaId(null);
    setMessages([]);
    setEvaluation(null);
  }, []);

  const handlePersonaChange = useCallback((newPersonaId: string) => {
    setPersonaId(newPersonaId);
    setMessages([]);
    setEvaluation(null);
  }, []);

  const executeTurn = useCallback(async (currentMessages: SimMessage[]) => {
    if (!personaId) return;

    setIsLoading(true);

    try {
      const res = await apiRequest("POST", "/api/chat/turn", {
        mode,
        personaId,
        conversationHistory: currentMessages.map((m) => ({
          role: m.role,
          content: m.content,
        })),
      });

      const data = await res.json();

      const newMessages: SimMessage[] = data.new_messages.map(
        (msg: { role: string; content: string }, i: number) => ({
          id: `${Date.now()}-${i}`,
          role: msg.role as "client" | "atlas",
          content: msg.content,
          timestamp: Date.now(),
        })
      );

      setMessages((prev) => [...prev, ...newMessages]);
    } catch (error: any) {
      toast({
        title: "오류 발생",
        description: error.message || "시뮬레이션 턴 실행 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [mode, personaId, toast]);

  const handleStartSimulation = useCallback(() => {
    executeTurn([]);
  }, [executeTurn]);

  const handleNextTurn = useCallback(() => {
    executeTurn(messages);
  }, [executeTurn, messages]);

  const handleEvaluate = useCallback(async () => {
    if (!personaId || messages.length === 0) return;

    setIsEvaluating(true);

    try {
      const res = await apiRequest("POST", "/api/evaluate/session", {
        mode,
        personaId,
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
  }, [mode, personaId, messages, toast]);

  const handleReset = useCallback(() => {
    setMessages([]);
    setEvaluation(null);
  }, []);

  return (
    <div className="flex flex-col h-screen bg-background" data-testid="dashboard">
      <header className="flex items-center justify-between gap-3 px-4 py-3 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-primary" />
            <span className="font-semibold text-sm hidden sm:inline">Atlas Simulator</span>
          </div>
          <ModeSwitcher mode={mode} onModeChange={handleModeChange} />
          <PersonaSelector
            mode={mode}
            selectedPersonaId={personaId}
            onPersonaChange={handlePersonaChange}
          />
        </div>
        <ThemeToggle />
      </header>

      <div className="flex flex-1 overflow-hidden">
        <div className="flex-1 border-r min-w-0">
          <ChatPanel
            mode={mode}
            persona={currentPersona}
            messages={messages}
            isLoading={isLoading}
            onStartSimulation={handleStartSimulation}
            onNextTurn={handleNextTurn}
            onReset={handleReset}
          />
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
