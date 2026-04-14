import { useState, useCallback, useEffect, useRef } from "react";
import { MessageCircle, ChevronDown } from "lucide-react";
import { type AgentMode, type BrandType, type ChatMode, type EvaluationResult, type Persona, type Session, blackyakPersonas, kleannaraPersonas, kaimPersonas, careerPersonas, clevelPersonas, conferencePersonas, samsungIRPersonas } from "@shared/schema";
import { ModeSwitcher } from "@/components/mode-switcher";
import { BrandSelector } from "@/components/brand-selector";
import { ChatPanel, type SimMessage, type VoiceMode, type ChartData } from "@/components/chat-panel";
import { EvaluationDashboard } from "@/components/evaluation-dashboard";
import { HistorySidebar } from "@/components/history-sidebar";
import { ThemeToggle } from "@/components/theme-toggle";
import { MainView, CARD_TO_SECTION } from "@/components/main-view";
import { LandingScreen } from "@/components/landing-screen";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export interface SuggestChip {
  label: string;
  cardId: string;
}

function parseCardTag(text: string): { cleaned: string; cardId: string | null; suggestChips: SuggestChip[] } {
  const regex = /\[CARD:([^\]]+)\]/g;
  let cardId: string | null = null;
  const match = regex.exec(text);
  if (match) {
    const raw = match[1];
    cardId = raw.includes(",") ? raw.split(",")[0].trim() : raw.trim();
  }

  const suggestChips: SuggestChip[] = [];
  const suggestRegex = /\[SUGGEST:(.+?):(\w+)\]/g;
  let sm;
  while ((sm = suggestRegex.exec(text)) !== null) {
    suggestChips.push({ label: sm[1], cardId: sm[2] });
  }

  const cleaned = text
    .replace(/\[CARD:[^\]]+\]/g, "")
    .replace(/\[SUGGEST:.+?:\w+\]/g, "")
    .trim();
  return { cleaned, cardId, suggestChips };
}
export default function Dashboard() {
  const [mode, setMode] = useState<AgentMode>("namyeongdong");
  const [brand, setBrand] = useState<BrandType>("blackyak");
  const [chatMode, setChatMode] = useState<ChatMode>("manual");
  const [personaId, setPersonaId] = useState<string | null>(null);
  const [messages, setMessages] = useState<SimMessage[]>([]);
  const [evaluation, setEvaluation] = useState<EvaluationResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [typingMessageId, setTypingMessageId] = useState<string | null>(null);
  const [pendingChainMsgs, setPendingChainMsgs] = useState<SimMessage[]>([]);
  const [sessionId, setSessionId] = useState<number | null>(null);
  const lastStockChartRef = useRef<ChartData[] | undefined>(undefined);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [viewingSession, setViewingSession] = useState<Session | null>(null);
  const greetingFetchedRef = useRef(false);
  const { toast } = useToast();

  const [isEvaluationDone, setIsEvaluationDone] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("hero");
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [entered, setEntered] = useState(false);
  const enterTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleEnter = useCallback(() => {
    setEntered(true);
    if (enterTimerRef.current) clearTimeout(enterTimerRef.current);
    enterTimerRef.current = setTimeout(() => {
      enterTimerRef.current = null;
      setVoiceMode("voice");
      localStorage.setItem("atlas_voice_mode", "voice");
      setIsChatOpen(true);
    }, 800);
  }, []);

  const [voiceMode, setVoiceMode] = useState<VoiceMode>(() => {
    try {
      return (localStorage.getItem("atlas_voice_mode") as VoiceMode) || "voice";
    } catch {
      return "voice";
    }
  });
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [isAudioPaused, setIsAudioPaused] = useState(false);
  const persistentAudioRef = useRef<HTMLAudioElement | null>(null);
  const currentBlobUrlRef = useRef<string | null>(null);
  const ttsAbortRef = useRef<AbortController | null>(null);
  const audioResolveRef = useRef<(() => void) | null>(null);
  const blobQueueRef = useRef<string[]>([]);

  const getPersistentAudio = useCallback((): HTMLAudioElement => {
    if (!persistentAudioRef.current) {
      const el = new Audio();
      el.playsInline = true;
      (el as any).setAttribute?.("playsinline", "true");
      (el as any).setAttribute?.("webkit-playsinline", "true");
      persistentAudioRef.current = el;
    }
    return persistentAudioRef.current;
  }, []);

  const revokeCurrentBlob = useCallback(() => {
    if (currentBlobUrlRef.current) {
      URL.revokeObjectURL(currentBlobUrlRef.current);
      currentBlobUrlRef.current = null;
    }
  }, []);

  const SILENT_WAV = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=";

  const safeAudioReset = useCallback((audio: HTMLAudioElement) => {
    audio.pause();
    audio.currentTime = 0;
    audio.src = SILENT_WAV;
    audio.play().then(() => audio.pause()).catch(() => {});
  }, []);

  const stopAudio = useCallback(() => {
    if (ttsAbortRef.current) {
      try { ttsAbortRef.current.abort(new DOMException("user_stop", "AbortError")); } catch {}
      ttsAbortRef.current = null;
    }
    const audio = persistentAudioRef.current;
    if (audio) {
      audio.onended = null;
      audio.onerror = null;
      safeAudioReset(audio);
    }
    revokeCurrentBlob();
    blobQueueRef.current.forEach(u => URL.revokeObjectURL(u));
    blobQueueRef.current = [];
    if (audioResolveRef.current) {
      audioResolveRef.current();
      audioResolveRef.current = null;
    }
    setIsAudioPlaying(false);
    setIsAudioPaused(false);
  }, [revokeCurrentBlob, safeAudioReset]);

  const pauseAudio = useCallback(() => {
    const audio = persistentAudioRef.current;
    if (audio && !audio.paused) {
      audio.pause();
      setIsAudioPaused(true);
    }
  }, []);

  const resumeAudio = useCallback(() => {
    const audio = persistentAudioRef.current;
    if (audio && audio.paused && isAudioPaused) {
      audio.play().catch(() => {});
      setIsAudioPaused(false);
    }
  }, [isAudioPaused]);

  const modeRef = useRef(mode);
  modeRef.current = mode;
  const brandRef = useRef(brand);
  brandRef.current = brand;

  const playTTS = useCallback((text: string, role: string = "atlas"): Promise<void> => {
    stopAudio();
    blobQueueRef.current = [];

    const audio = getPersistentAudio();

    return new Promise<void>((resolve) => {
      const controller = new AbortController();
      ttsAbortRef.current = controller;
      audioResolveRef.current = resolve;
      setIsAudioPlaying(true);

      let resolved = false;
      const safeResolve = () => {
        if (resolved) return;
        resolved = true;
        resolve();
      };

      const volume = role === "clevel-ceo" ? 1.0 : 0.8;
      audio.volume = volume;

      const cleanup = () => {
        blobQueueRef.current.forEach(u => URL.revokeObjectURL(u));
        blobQueueRef.current = [];
        revokeCurrentBlob();
        audio.onended = null;
        audio.onerror = null;
        audio.pause();
        audio.currentTime = 0;
        audio.src = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=";
        audio.play().then(() => audio.pause()).catch(() => {});
        audioResolveRef.current = null;
        setIsAudioPlaying(false);
      };

      const splitSentences = (t: string): string[] => {
        const parts = t.split(/(?<=[.!?。\n])\s*/g).filter(s => s.trim().length > 0);
        if (parts.length <= 1) return [t];
        const merged: string[] = [];
        let current = "";
        for (const part of parts) {
          if (current.length + part.length < 120) {
            current += (current ? " " : "") + part;
          } else {
            if (current) merged.push(current);
            current = part;
          }
        }
        if (current) merged.push(current);
        return merged.length > 0 ? merged : [t];
      };

      const fetchChunk = async (chunk: string): Promise<string | null> => {
        if (controller.signal.aborted) return null;
        try {
          const res = await fetch("/api/tts/stream", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text: chunk, role }),
            signal: controller.signal,
          });
          if (!res.ok) throw new Error("TTS failed");
          const blob = await res.blob();
          if (controller.signal.aborted) return null;
          return URL.createObjectURL(blob);
        } catch (err: any) {
          if (err.name === "AbortError" || controller.signal.aborted) return null;
          throw err;
        }
      };

      const playSingleBlob = (blobUrl: string): Promise<void> => {
        return new Promise<void>((resolvePlay) => {
          if (controller.signal.aborted) { resolvePlay(); return; }

          let settled = false;
          let safetyTimer: ReturnType<typeof setTimeout> | null = null;
          const settle = () => {
            if (settled) return;
            settled = true;
            if (safetyTimer) clearTimeout(safetyTimer);
            revokeCurrentBlob();
            resolvePlay();
          };

          safetyTimer = setTimeout(() => {
            console.warn("[TTS] Audio safety timeout — forcing resolve");
            try { audio.pause(); } catch {}
            settle();
          }, 120_000);

          revokeCurrentBlob();
          currentBlobUrlRef.current = blobUrl;
          audio.onended = settle;
          audio.onerror = settle;
          audio.src = blobUrl;
          audio.play().catch(() => settle());
        });
      };

      (async () => {
        try {
          const sentences = splitSentences(text);

          if (sentences.length <= 1) {
            const blobUrl = await fetchChunk(text);
            if (!blobUrl || controller.signal.aborted) { cleanup(); safeResolve(); return; }
            await playSingleBlob(blobUrl);
            cleanup();
            safeResolve();
            return;
          }

          let allFetched = false;

          const fetchSequentially = async () => {
            for (let i = 0; i < sentences.length; i++) {
              if (controller.signal.aborted) return;
              const blobUrl = await fetchChunk(sentences[i]);
              if (blobUrl && !controller.signal.aborted) {
                blobQueueRef.current.push(blobUrl);
              }
            }
            allFetched = true;
          };

          const playSequentially = async () => {
            while (!allFetched || blobQueueRef.current.length > 0) {
              if (controller.signal.aborted) break;
              if (blobQueueRef.current.length > 0) {
                const blobUrl = blobQueueRef.current.shift()!;
                await playSingleBlob(blobUrl);
              } else {
                await new Promise(r => setTimeout(r, 50));
              }
            }
            cleanup();
            safeResolve();
          };

          fetchSequentially();

          await new Promise<void>(waitResolve => {
            const check = () => {
              if (controller.signal.aborted) { waitResolve(); return; }
              if (blobQueueRef.current.length > 0) { waitResolve(); return; }
              setTimeout(check, 30);
            };
            check();
          });

          if (controller.signal.aborted) { cleanup(); safeResolve(); return; }
          await playSequentially();
        } catch (err: any) {
          if (err.name !== "AbortError" && err?.message !== "user_stop" && !controller.signal.aborted) {
            console.warn("[TTS] Pipelined playback failed:", err.message);
          }
          cleanup();
          safeResolve();
        }
      })();
    });
  }, [stopAudio, getPersistentAudio, revokeCurrentBlob]);

  const unlockAudio = useCallback(() => {
    const audio = getPersistentAudio();
    if (!(audio as any)._unlocked) {
      audio.src = SILENT_WAV;
      audio.play().then(() => {
        audio.pause();
        (audio as any)._unlocked = true;
      }).catch(() => {});
    }
  }, [getPersistentAudio]);

  const handleVoiceModeChange = useCallback((newMode: VoiceMode) => {
    if (newMode === "text") {
      stopAudio();
    } else {
      unlockAudio();
    }
    setVoiceMode(newMode);
    try {
      localStorage.setItem("atlas_voice_mode", newMode);
    } catch {}
  }, [stopAudio, unlockAudio]);

  const allPersonas = [...blackyakPersonas, ...kleannaraPersonas, ...kaimPersonas, ...careerPersonas, ...clevelPersonas, ...conferencePersonas, ...samsungIRPersonas];
  const currentPersona: Persona | null = personaId
    ? allPersonas.find((p) => p.id === personaId) || null
    : null;

  const saveSession = useCallback(async (
    msgs: { role: string; content: string }[],
    currentMode: AgentMode,
    currentBrand: BrandType,
    currentChatMode: ChatMode,
    currentPersonaId: string | null,
    currentSessionId: number | null,
  ): Promise<number | null> => {
    try {
      if (currentSessionId) {
        await apiRequest("PATCH", `/api/sessions/${currentSessionId}/messages`, { messages: msgs });
        return currentSessionId;
      } else {
        const persona = currentPersonaId ? allPersonas.find(p => p.id === currentPersonaId) : null;
        const res = await apiRequest("POST", "/api/sessions", {
          mode: currentMode,
          brand: currentMode === "brand" ? currentBrand : null,
          chatMode: currentChatMode,
          personaId: currentPersonaId,
          personaName: persona?.name || null,
          messages: msgs,
          messageCount: msgs.length,
        });
        const session = await res.json();
        return session.id;
      }
    } catch {
      return currentSessionId;
    }
  }, [allPersonas]);

  const resetState = useCallback(() => {
    stopAudio();
    setMessages([]);
    setEvaluation(null);
    setIsEvaluationDone(false);
    setIsTyping(false);
    setTypingMessageId(null);
    setPendingChainMsgs([]);
    setSessionId(null);
    setViewingSession(null);
    setActiveSection("hero");
    if (enterTimerRef.current) { clearTimeout(enterTimerRef.current); enterTimerRef.current = null; }
    setEntered(false);
    setIsChatOpen(false);
    greetingFetchedRef.current = false;
  }, [stopAudio]);

  const processedCardIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (mode !== "conference") return;
    for (const msg of messages) {
      if (msg.role !== "atlas") continue;
      if (processedCardIdsRef.current.has(msg.id)) continue;
      processedCardIdsRef.current.add(msg.id);
      const { cardId, suggestChips } = parseCardTag(msg.content);
      if (cardId) {
        const sectionId = CARD_TO_SECTION[cardId] || cardId;
        setActiveSection(sectionId);
      }
      if (suggestChips.length > 0 && !msg.suggestChips) {
        setMessages(prev => prev.map(m =>
          m.id === msg.id ? { ...m, suggestChips } : m
        ));
      }
    }
  }, [messages, mode]);

  useEffect(() => {
    processedCardIdsRef.current.clear();
  }, [mode]);

  const handleModeChange = useCallback((newMode: AgentMode) => {
    setMode(newMode);
    setPersonaId(null);
    setChatMode(newMode === "conference" || newMode === "samsung-ir" || newMode === "namyeongdong" ? "manual" : "auto");
    resetState();
  }, [resetState]);

  const handleBrandChange = useCallback((newBrand: BrandType) => {
    setBrand(newBrand);
    setPersonaId(null);
    resetState();
  }, [resetState]);

  const [pendingPrompt, setPendingPrompt] = useState<string | null>(null);

  const handlePersonaChange = useCallback((newPersonaId: string, randomPrompt?: string) => {
    setPersonaId(newPersonaId);
    resetState();
    if (randomPrompt) {
      setPendingPrompt(randomPrompt);
    }
  }, [resetState]);

  const handleChatModeChange = useCallback((newChatMode: ChatMode) => {
    setChatMode(newChatMode);
    setVoiceMode("voice");
    localStorage.setItem("atlas_voice_mode", "voice");
    resetState();
  }, [resetState]);

  const fetchGreeting = useCallback(async (currentMode: AgentMode, currentBrand: BrandType) => {
    const res = await apiRequest("POST", "/api/chat/turn", {
      mode: currentMode,
      brand: currentMode === "brand" ? currentBrand : "blackyak",
      conversationHistory: [],
    });
    const data = await res.json();
    return data.atlas_message as string;
  }, []);

  const voiceModeRef = useRef(voiceMode);
  voiceModeRef.current = voiceMode;

  const resolveTTSRole = useCallback((messageRole: "atlas" | "client"): string => {
    if (modeRef.current === "clevel") {
      return messageRole === "atlas" ? "clevel-atlas" : "clevel-ceo";
    }
    if (modeRef.current === "conference") {
      return messageRole === "atlas" ? "conference-atlas" : "conference-client";
    }
    if (modeRef.current === "samsung-ir") {
      return messageRole === "atlas" ? "samsung-ir-atlas" : "client";
    }
    if (modeRef.current === "namyeongdong") {
      return messageRole === "atlas" ? "samsung-ir-atlas" : "client";
    }
    if (modeRef.current === "brand" && brandRef.current === "kleannara") {
      return messageRole === "atlas" ? "kleannara-atlas" : "kleannara-client";
    }
    return messageRole;
  }, []);

  const maybePlayTTS = useCallback(async (text: string, role: string = "atlas") => {
    if (voiceModeRef.current !== "voice") return;
    if (!text || text.length === 0) return;
    const cleaned = modeRef.current === "conference" ? text.replace(/\[CARD:[^\]]+\]/g, "").replace(/\[SUGGEST:.+?:\w+\]/g, "").trim() : text;
    if (!cleaned) return;
    await playTTS(cleaned, role);
  }, [playTTS]);

  useEffect(() => {
    if (chatMode !== "manual") return;
    if (greetingFetchedRef.current) return;
    if (messages.length > 0) return;
    if (viewingSession) return;
    if (mode === "conference" && !isChatOpen) return;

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

        if (voiceModeRef.current === "voice") {
          const ttsText = modeRef.current === "conference" ? greetingText.replace(/\[CARD:[^\]]+\]/g, "").replace(/\[SUGGEST:.+?:\w+\]/g, "").trim() : greetingText;
          if (ttsText) playTTS(ttsText, resolveTTSRole("atlas"));
        }

        const newId = await saveSession(
          [{ role: "atlas", content: greetingText }],
          mode, brand, "manual", null, null,
        );
        if (newId) setSessionId(newId);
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
  }, [chatMode, mode, brand, messages.length, viewingSession, isChatOpen, fetchGreeting, saveSession, toast, playTTS]);

  const handleTypingComplete = useCallback((_messageId: string) => {
    setTypingMessageId(null);
    setIsTyping(false);
  }, []);

  const chainDelayRef = useRef(false);
  useEffect(() => {
    if (isTyping || typingMessageId) return;
    if (isAudioPlaying && voiceModeRef.current === "voice") return;
    if (pendingChainMsgs.length === 0) return;
    if (chainDelayRef.current) return;

    const [next, ...rest] = pendingChainMsgs;
    const delay = 1200;

    if (delay > 0) {
      chainDelayRef.current = true;
      setIsLoading(true);
      const timer = setTimeout(() => {
        chainDelayRef.current = false;
        setIsLoading(false);
        const msg = { ...next, fadeIn: true };
        setPendingChainMsgs(rest);
        setMessages((prev) => [...prev, msg]);
        if (voiceModeRef.current === "voice") {
          maybePlayTTS(msg.content, resolveTTSRole(msg.role));
        }
      }, delay);
      return () => { clearTimeout(timer); chainDelayRef.current = false; setIsLoading(false); };
    }

    const msg = { ...next, fadeIn: true };
    setPendingChainMsgs(rest);
    setMessages((prev) => [...prev, msg]);

    if (voiceModeRef.current === "voice") {
      maybePlayTTS(msg.content, resolveTTSRole(msg.role));
    }
  }, [isTyping, typingMessageId, pendingChainMsgs, maybePlayTTS, isAudioPlaying, resolveTTSRole]);

  const handleStartSimulation = useCallback(async () => {
    if (!personaId) return;

    unlockAudio();
    stopAudio();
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

      if (voiceModeRef.current === "voice") {
        const ttsGreeting = modeRef.current === "conference" ? greetingText.replace(/\[CARD:[^\]]+\]/g, "").replace(/\[SUGGEST:.+?:\w+\]/g, "").trim() : greetingText;
        if (ttsGreeting) playTTS(ttsGreeting, resolveTTSRole("atlas"));
      }

      const newId = await saveSession(
        [{ role: "atlas", content: greetingText }],
        mode, brand, "auto", personaId, null,
      );
      if (newId) setSessionId(newId);

      const clientRes = await apiRequest("POST", "/api/chat/turn", {
        mode,
        brand: mode === "brand" ? brand : "blackyak",
        personaId,
        conversationHistory: [{ role: "atlas", content: greetingText }],
      });
      const clientData = await clientRes.json();

      if (clientData.client_message) {
        const chainMsgs: SimMessage[] = [
          {
            id: `${now + 1}-client`,
            role: "client",
            content: clientData.client_message,
            timestamp: now + 1,
            fadeIn: true,
          },
        ];

        if (clientData.atlas_message) {
          const initApiCharts: ChartData[] = Array.isArray(clientData.charts) ? clientData.charts : [];
          chainMsgs.push({
            id: `${now + 2}-atlas`,
            role: "atlas",
            content: clientData.atlas_message,
            timestamp: now + 2,
            fadeIn: true,
            charts: initApiCharts.length > 0 ? initApiCharts : undefined,
          });
        }

        setPendingChainMsgs(chainMsgs);

        if (newId) {
          const allMsgs = [
            { role: "atlas", content: greetingText },
            { role: "client", content: clientData.client_message },
            ...(clientData.atlas_message ? [{ role: "atlas", content: clientData.atlas_message }] : []),
          ];
          saveSession(allMsgs, mode, brand, "auto", personaId, newId);
        }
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
  }, [mode, brand, personaId, fetchGreeting, saveSession, toast, stopAudio, playTTS, unlockAudio]);

  const handleNextTurn = useCallback(async () => {
    if (!personaId) return;

    stopAudio();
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
      const chainMsgs: SimMessage[] = [];

      if (data.client_message) {
        chainMsgs.push({
          id: `${now}-client`,
          role: "client",
          content: data.client_message,
          timestamp: now,
          fadeIn: true,
        });
      }

      const autoApiCharts: ChartData[] = Array.isArray(data.charts) ? data.charts : [];
      chainMsgs.push({
        id: `${now + 1}-atlas`,
        role: "atlas",
        content: data.atlas_message,
        timestamp: now + 1,
        fadeIn: true,
        charts: autoApiCharts.length > 0 ? autoApiCharts : undefined,
        markers: Array.isArray(data.markers) ? data.markers : undefined,
        sort_used: data.sort_used,
      });

      setPendingChainMsgs(chainMsgs);

      const allMsgs = [
        ...messages.map(m => ({ role: m.role, content: m.content })),
        ...(data.client_message ? [{ role: "client", content: data.client_message }] : []),
        { role: "atlas", content: data.atlas_message },
      ];
      saveSession(allMsgs, mode, brand, "auto", personaId, sessionId);
    } catch (error: any) {
      toast({
        title: "오류 발생",
        description: error.message || "대화 처리 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [mode, brand, personaId, messages, sessionId, saveSession, toast, stopAudio, maybePlayTTS]);

  const detectStaticChart = useCallback((userText: string) => {
    const t = userText.toLowerCase();
    const stockKeywords = ["추이", "차트", "그래프", "흐름", "이력", "변동", "움직"];
    const costKeywords = ["비용", "원가", "판관비", "연구개발비", "영업비용"];
    const perfKeywords = ["실적", "매출", "영업이익", "연간", "분기", "revenue", "profit", "어닝", "재무"];
    const segKeywords = ["사업부문", "세그먼트", "dx", "ds", "부문별", "매출 구조", "사업 구조", "비중"];
    if (stockKeywords.some((k) => t.includes(k)) && lastStockChartRef.current) {
      return lastStockChartRef.current;
    }
    if (costKeywords.some((k) => t.includes(k))) {
      return [{
        type: "segment" as const,
        title: "삼성전자 비용 구조",
        subtitle: "2025년 기준 · 매출 333.6조 원 배분 (조 원)",
        data: [
          { name: "매출원가", value: 202.2, color: "#1428A0" },
          { name: "판관비 (R&D 제외)", value: 50.1, color: "#2563EB" },
          { name: "연구개발비", value: 37.7, color: "#60A5FA" },
          { name: "영업이익", value: 43.6, color: "#34d399" },
        ],
      }];
    }
    if (perfKeywords.some((k) => t.includes(k))) {
      return [{
        type: "performance" as const,
        title: "삼성전자 연간 실적",
        subtitle: "2021~2025년 (조 원)",
        data: [
          { year: "2021", revenue: 279.6, operatingProfit: 51.6 },
          { year: "2022", revenue: 302.2, operatingProfit: 43.4 },
          { year: "2023", revenue: 258.9, operatingProfit: 6.6 },
          { year: "2024", revenue: 300.9, operatingProfit: 32.7 },
          { year: "2025", revenue: 333.6, operatingProfit: 43.6 },
        ],
      }];
    }
    if (segKeywords.some((k) => t.includes(k))) {
      return [{
        type: "segment" as const,
        title: "삼성전자 사업부문 매출",
        subtitle: "2025년 기준 (조 원)",
        data: [
          { name: "DX부문", value: 188.0, color: "#1428A0" },
          { name: "DS부문", value: 130.1, color: "#2563EB" },
          { name: "SDC", value: 29.8, color: "#60A5FA" },
          { name: "Harman", value: 15.8, color: "#93C5FD" },
        ],
      }];
    }
    return undefined;
  }, []);

  const handleSendManualMessage = useCallback(async (text: string, area?: { name: string; x: number; y: number; radius: number }) => {
    if (isLoading) return;

    unlockAudio();
    stopAudio();
    if (isTyping) {
      setIsTyping(false);
      setTypingMessageId(null);
    }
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
      const timeoutMs = mode === "samsung-ir" ? 30000 : 15000;
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
      let res: Response;
      try {
        const body: Record<string, any> = {
          mode,
          brand: mode === "brand" ? brand : "blackyak",
          conversationHistory: withClient.map((m) => ({
            role: m.role,
            content: m.content,
          })),
          user_message: text,
        };
        if (area) {
          body.center_x = area.x;
          body.center_y = area.y;
          body.center_name = area.name;
          body.radius = area.radius;
        }
        res = await apiRequest("POST", "/api/chat/turn", body);
      } finally {
        clearTimeout(timeoutId);
      }

      const data = await res.json();
      if (!data.atlas_message) {
        throw new Error("서버에서 응답을 생성하지 못했습니다.");
      }

      const apiCharts: ChartData[] = Array.isArray(data.charts) ? data.charts : [];
      const stockChartTypes = ["stock_price", "stock_comparison", "stock_price_bar"] as const;
      const stockCharts = apiCharts.filter((c) => stockChartTypes.includes(c.type as (typeof stockChartTypes)[number]));
      if (stockCharts.length > 0) lastStockChartRef.current = stockCharts;
      const resolvedCharts = apiCharts.length > 0 ? apiCharts : (detectStaticChart(text) ?? []);
      const atlasMsg: SimMessage = {
        id: `${now + 1}-atlas`,
        role: "atlas",
        content: data.atlas_message,
        timestamp: now + 1,
        fadeIn: true,
        functionCalling: data.function_calling === true,
        charts: resolvedCharts.length > 0 ? resolvedCharts : undefined,
        markers: Array.isArray(data.markers) ? data.markers : undefined,
        sort_used: data.sort_used,
      };
      const allMsgs = [...withClient, atlasMsg];
      setMessages(allMsgs);

      maybePlayTTS(data.atlas_message, resolveTTSRole("atlas"));

      saveSession(
        allMsgs.map(m => ({ role: m.role, content: m.content })),
        mode, brand, "manual", personaId, sessionId,
      );
    } catch (error: any) {
      toast({
        title: "오류 발생",
        description: error.message || "대화 처리 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
      setIsTyping(false);
      setTypingMessageId(null);
    }
  }, [mode, brand, messages, isLoading, isTyping, sessionId, personaId, saveSession, toast, stopAudio, maybePlayTTS, resolveTTSRole, unlockAudio, detectStaticChart]);

  const handleEvaluate = useCallback(async () => {
    if (messages.length === 0) return;

    setIsEvaluating(true);

    try {
      const res = await apiRequest("POST", "/api/evaluate/session", {
        mode,
        brand: mode === "brand" ? brand : "blackyak",
        personaId: personaId || "manual",
        chatMode,
        conversationHistory: messages.map((m) => ({
          role: m.role,
          content: m.content,
        })),
      });

      const data: EvaluationResult = await res.json();
      setEvaluation(data);
      setIsEvaluationDone(true);

      if (sessionId) {
        apiRequest("PATCH", `/api/sessions/${sessionId}/evaluation`, data).catch(() => {});
      }

      if (mode === "clevel" && chatMode !== "auto" && data.briefingScript) {
        setTimeout(() => {
          if (modeRef.current === "clevel") {
            playTTS(data.briefingScript!, "analyst");
          }
        }, 600);
      }
    } catch (error: any) {
      toast({
        title: "평가 오류",
        description: error.message || "평가 실행 중 오류가 발생했습니다.",
        variant: "destructive",
      });
    } finally {
      setIsEvaluating(false);
    }
  }, [mode, brand, personaId, messages, sessionId, toast, playTTS]);

  const handleSelectSession = useCallback((session: Session) => {
    stopAudio();
    setActiveSection("hero");
    processedCardIdsRef.current.clear();
    setViewingSession(session);
    setMode(session.mode === "brand" || session.mode === "career" || session.mode === "clevel" || session.mode === "conference" || session.mode === "samsung-ir" || session.mode === "namyeongdong" ? session.mode as AgentMode : "namyeongdong");
    if (session.brand === "blackyak" || session.brand === "kleannara") setBrand(session.brand);
    setChatMode(session.chatMode === "auto" || session.chatMode === "manual" ? session.chatMode : "auto");
    setPersonaId(session.personaId);
    setSessionId(session.id);

    const rawMessages = Array.isArray(session.messages) ? session.messages : [];
    const msgs: SimMessage[] = (rawMessages as any[])
      .filter((m) => m && typeof m.role === "string" && typeof m.content === "string")
      .map((m, i) => ({
        id: `history-${session.id}-${i}`,
        role: m.role as "client" | "atlas",
        content: m.content,
        timestamp: new Date(session.createdAt).getTime() + i,
      }));
    setMessages(msgs);

    const eval_ = session.evaluation as any;
    const isValidEval = eval_ && (
      (typeof eval_.overallScore === "number" && Array.isArray(eval_.metrics)) ||
      (typeof eval_.coreIssueDiagnosis === "string")
    );
    setEvaluation(isValidEval ? eval_ as EvaluationResult : null);
    setIsTyping(false);
    setTypingMessageId(null);
    setPendingChainMsgs([]);
    greetingFetchedRef.current = true;
  }, [stopAudio]);

  const handleNewSession = useCallback(() => {
    resetState();
    queryClient.invalidateQueries({ queryKey: ["/api/sessions"] });
  }, [resetState]);

  const isClevelMode = mode === "clevel";
  const isConferenceMode = mode === "conference";

  const chatPanelElement = (
    <ChatPanel
      mode={mode}
      brand={brand}
      chatMode={chatMode}
      persona={currentPersona}
      personaId={personaId}
      messages={messages}
      isLoading={isLoading}
      isTyping={isTyping}
      isAudioPlaying={isAudioPlaying}
      typingMessageId={typingMessageId}
      viewingSession={!!viewingSession}
      voiceMode={voiceMode}
      onChatModeChange={handleChatModeChange}
      onPersonaChange={handlePersonaChange}
      onStartSimulation={handleStartSimulation}
      onNextTurn={handleNextTurn}
      onSendManualMessage={handleSendManualMessage}
      onReset={handleNewSession}
      onTypingComplete={handleTypingComplete}
      onVoiceModeChange={handleVoiceModeChange}
      onStopAudio={stopAudio}
      onUnlockAudio={unlockAudio}
      isAudioPaused={isAudioPaused}
      onPauseAudio={pauseAudio}
      onResumeAudio={resumeAudio}
      pendingPrompt={pendingPrompt}
      onPendingPromptConsumed={() => setPendingPrompt(null)}
      micDisabled={isEvaluationDone || isEvaluating}
      activeCard={activeSection}
      onSelectCard={(cardId) => setActiveSection(CARD_TO_SECTION[cardId] || cardId)}
    />
  );

  return (
    <div className={`flex flex-col h-screen ${isClevelMode ? "exec-theme exec-bg" : ""}`} data-testid="dashboard">
      {isClevelMode ? (
        <header className="exec-header flex items-center justify-between gap-2 px-3 sm:px-6 py-3 sm:py-5 sticky top-0 z-50">
          <div className="flex items-center gap-2 sm:gap-4 min-w-0">
            <ModeSwitcher mode={mode} onModeChange={handleModeChange} />
          </div>
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              onClick={() => setHistoryOpen(!historyOpen)}
              className={`exec-btn-secondary px-2 sm:px-3 py-1.5 text-[11px] sm:text-xs whitespace-nowrap ${historyOpen ? "!border-[hsl(var(--exec-navy)/0.5)]" : ""}`}
              data-testid="button-toggle-history"
            >
              대화 이력
            </button>
            <ThemeToggle />
          </div>
        </header>
      ) : (
        <header className={`flex items-center justify-between gap-3 px-4 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50 ${isConferenceMode && entered ? "py-2" : "py-3"}`}>
          <div className="flex items-center gap-3 flex-wrap">
            <ModeSwitcher mode={mode} onModeChange={handleModeChange} />
            {mode === "brand" && (
              <BrandSelector brand={brand} onBrandChange={handleBrandChange} />
            )}
          </div>
          {isConferenceMode && entered && (
            <div className="flex items-center gap-1 overflow-x-auto" data-testid="header-nav-links">
              {[
                { id: "hero", label: "홈" },
                { id: "overview", label: "과정 소개" },
                { id: "curriculum", label: "커리큘럼" },
                { id: "faculty", label: "교수진" },
                { id: "venue", label: "장소" },
                { id: "hangzhou", label: "중국AI워크숍" },
                { id: "network", label: "원우네트워크" },
                { id: "enrollment", label: "모집요강" },
              ].map((l) => (
                <button
                  key={l.id}
                  onClick={() => setActiveSection(l.id)}
                  className={`px-2 py-1 rounded text-[11px] font-medium whitespace-nowrap transition-colors ${
                    activeSection === l.id
                      ? "bg-[#2E9E5A] text-white"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  }`}
                  data-testid={`header-nav-${l.id}`}
                >
                  {l.label}
                </button>
              ))}
            </div>
          )}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setHistoryOpen(!historyOpen)}
              className={`px-3 py-1.5 rounded text-xs font-medium transition-all duration-200 ${
                historyOpen
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              }`}
              data-testid="button-toggle-history"
            >
              대화 이력
            </button>
            <ThemeToggle />
          </div>
        </header>
      )}

      <div className={`flex flex-1 overflow-hidden ${isClevelMode ? "exec-bg" : ""}`}>
        {historyOpen && (
          <HistorySidebar
            isOpen={historyOpen}
            onClose={() => setHistoryOpen(false)}
            onSelectSession={handleSelectSession}
            activeSessionId={sessionId}
            currentMode={mode}
          />
        )}

        {isConferenceMode ? (
          <div className="flex-1 min-w-0 flex flex-col overflow-hidden relative" style={{ opacity: 1 }}>
            <div className={`landing-layer ${entered ? "fade-out" : ""}`}>
              <LandingScreen onEnter={handleEnter} />
            </div>

            {!entered && (
              <button
                className="landing-chat-btn"
                onClick={handleEnter}
                data-testid="btn-landing-chat"
              >
                <span className="sound-ring sound-ring-1" />
                <span className="sound-ring sound-ring-2" />
                <span className="sound-ring sound-ring-3" />
                <span className="sound-ring sound-ring-4" />
                <MessageCircle className="w-5 h-5 relative z-10" />
                <span className="relative z-10">AI 리더십 원우회 AI 비서</span>
              </button>
            )}

            <div className={`main-layer ${entered ? "fade-in" : ""}`}>
              <div className="w-full h-full flex flex-col" data-testid="conference-viewer-area">
                {viewingSession && (
                  <div className="flex items-center justify-between px-4 py-2 border-b bg-muted/50 relative z-20">
                    <span className="text-xs text-muted-foreground">이전 상담 내역을 조회 중입니다.</span>
                    <button
                      onClick={handleNewSession}
                      className="text-xs font-medium hover:underline text-[#2E9E5A]"
                      data-testid="button-new-session"
                    >
                      새 상담 시작
                    </button>
                  </div>
                )}
                <div className="flex-1 min-h-0 overflow-hidden">
                  <MainView activeSection={activeSection} onNavigate={(sectionId) => setActiveSection(sectionId)} />
                </div>
              </div>
            </div>

            {entered && !isChatOpen && (
              <button
                onClick={() => { setVoiceMode("voice"); localStorage.setItem("atlas_voice_mode", "voice"); setIsChatOpen(true); }}
                className="fixed bottom-8 right-8 z-50 flex items-center gap-2 bg-[#2E9E5A] text-white pl-4 pr-5 py-3 rounded-full shadow-xl hover:bg-[#258A4E] transition-all duration-300 hover:scale-105 group"
                data-testid="button-open-chat"
              >
                <span className="absolute inset-0 rounded-full bg-[#2E9E5A] animate-ping opacity-20" />
                <span className="absolute inset-[-3px] rounded-full border-2 border-[#2E9E5A]/40 animate-pulse" />
                <MessageCircle className="w-5 h-5 relative z-10" />
                <span className="text-sm font-medium relative z-10">AI 리더십 원우회 AI 비서</span>
              </button>
            )}

            {entered && isChatOpen && (
              <div
                className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 w-[calc(100vw-2rem)] max-w-[400px] h-[75vh] max-h-[680px] bg-white border border-gray-200 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-chat-popup text-gray-900"
                data-testid="conference-chat-popup"
              >
                <div className="flex items-center justify-between px-4 py-2.5 border-b bg-[#2E9E5A] rounded-t-2xl">
                  <div className="flex items-center gap-2">
                    <MessageCircle className="w-4 h-4 text-white" />
                    <span className="text-white font-semibold text-sm">AI 리더십 과정 AI 비서</span>
                  </div>
                  <button
                    onClick={() => { stopAudio(); setIsChatOpen(false); }}
                    className="text-white/80 hover:text-white transition-colors p-1 rounded-md hover:bg-white/10"
                    data-testid="button-close-chat"
                  >
                    <ChevronDown className="w-5 h-5" />
                  </button>
                </div>
                <div className="flex-1 min-h-0 overflow-hidden">
                  {chatPanelElement}
                </div>
              </div>
            )}
          </div>
        ) : (
          <>
            <div className="flex-1 min-w-0 flex flex-col">
              {viewingSession && (
                <div className={`flex items-center justify-between px-4 py-2 border-b ${isClevelMode ? "exec-surface" : "bg-muted/50"}`}>
                  <span className={`text-xs ${isClevelMode ? "exec-text-muted" : "text-muted-foreground"}`}>이전 상담 내역을 조회 중입니다.</span>
                  <button
                    onClick={handleNewSession}
                    className={`text-xs font-medium hover:underline ${isClevelMode ? "exec-gold-text" : "text-primary"}`}
                    data-testid="button-new-session"
                  >
                    새 상담 시작
                  </button>
                </div>
              )}
              <div className="flex-1 min-h-0">
                {chatPanelElement}
              </div>
            </div>
            <div className={`shrink-0 hidden md:block ${isClevelMode ? "w-[360px] border-l exec-border-subtle" : "w-[380px] border-l"}`}>
              <EvaluationDashboard
                mode={mode}
                brand={brand}
                chatMode={chatMode}
                evaluation={evaluation}
                isEvaluating={isEvaluating}
                hasMessages={messages.length > 0}
                messages={messages}
                persona={currentPersona}
                onEvaluate={handleEvaluate}
                onPlayBriefing={isClevelMode ? (text: string) => playTTS(text, "analyst") : undefined}
                isAudioPlaying={isClevelMode ? isAudioPlaying : false}
                onStopAudio={isClevelMode ? stopAudio : undefined}
                onReset={isEvaluationDone ? handleNewSession : undefined}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
