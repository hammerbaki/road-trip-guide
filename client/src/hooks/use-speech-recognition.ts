import { useState, useRef, useCallback, useEffect } from "react";

interface UseSpeechRecognitionReturn {
  isListening: boolean;
  transcript: string;
  interimTranscript: string;
  error: string | null;
  isSupported: boolean;
  startListening: () => void;
  stopAndSend: () => void;
  cancelListening: () => void;
}

export function useSpeechRecognition(
  lang: string = "ko-KR",
  onResult?: (text: string) => void,
): UseSpeechRecognitionReturn {
  const [isListening, setIsListening] = useState(false);
  const [finalText, setFinalText] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [error, setError] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);
  const onResultRef = useRef(onResult);
  const allFinalsRef = useRef("");
  const sessionFinalsRef = useRef("");
  const interimRef = useRef("");
  const stoppedByUserRef = useRef(false);
  onResultRef.current = onResult;

  const SpeechRecognition =
    typeof window !== "undefined"
      ? (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
      : null;

  const isSupported = !!SpeechRecognition;

  const cleanup = useCallback(() => {
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch {}
      recognitionRef.current = null;
    }
    setIsListening(false);
    setInterimTranscript("");
  }, []);

  const cancelListening = useCallback(() => {
    stoppedByUserRef.current = true;
    cleanup();
    setFinalText("");
    allFinalsRef.current = "";
    sessionFinalsRef.current = "";
    interimRef.current = "";
  }, [cleanup]);

  const stopAndSend = useCallback(() => {
    stoppedByUserRef.current = true;

    const prior = allFinalsRef.current;
    const current = sessionFinalsRef.current;
    const interim = interimRef.current;
    const parts = [prior, current, interim].filter(Boolean).join(" ");
    const result = parts.trim();

    allFinalsRef.current = "";
    sessionFinalsRef.current = "";
    interimRef.current = "";

    cleanup();

    if (result) {
      setFinalText(result);
      onResultRef.current?.(result);
    }
  }, [cleanup]);

  const startListening = useCallback(async () => {
    if (!SpeechRecognition) {
      setError("이 브라우저에서 음성 인식을 지원하지 않습니다.");
      return;
    }

    if (recognitionRef.current) {
      try { recognitionRef.current.onend = null; } catch {}
      try { recognitionRef.current.onerror = null; } catch {}
      try { recognitionRef.current.onresult = null; } catch {}
      try { recognitionRef.current.abort(); } catch {}
      recognitionRef.current = null;
    }

    setIsListening(false);
    setError(null);
    setFinalText("");
    setInterimTranscript("");
    allFinalsRef.current = "";
    sessionFinalsRef.current = "";
    interimRef.current = "";
    stoppedByUserRef.current = false;

    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach(track => track.stop());
      } catch (err) {
        console.warn("[SpeechRecognition] 마이크 세션 전환 실패:", err);
      }
    }

    const recognition = new SpeechRecognition();
    recognition.lang = lang;
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event: any) => {
      let thisSessionFinal = "";
      let currentInterim = "";

      for (let i = 0; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          thisSessionFinal += result[0].transcript;
        } else {
          currentInterim += result[0].transcript;
        }
      }

      sessionFinalsRef.current = thisSessionFinal;
      interimRef.current = currentInterim;

      const priorSessions = allFinalsRef.current;
      const combinedFinal = priorSessions
        ? priorSessions + " " + thisSessionFinal
        : thisSessionFinal;

      setFinalText(combinedFinal.trim());
      setInterimTranscript(currentInterim);
    };

    recognition.onerror = (event: any) => {
      console.warn("[SpeechRecognition] onerror:", event.error);
      if (event.error === "no-speech") {
        return;
      }
      if (event.error === "aborted") {
        setIsListening(false);
        if (recognitionRef.current === recognition) recognitionRef.current = null;
        return;
      }
      const errorMessages: Record<string, string> = {
        "not-allowed": "마이크 접근이 거부되었습니다. 브라우저 설정에서 마이크를 허용해주세요.",
        "audio-capture": "마이크를 찾을 수 없습니다.",
        network: "네트워크 오류가 발생했습니다.",
      };
      setError(errorMessages[event.error] || `음성 인식 오류: ${event.error}`);
      setIsListening(false);
      if (recognitionRef.current === recognition) recognitionRef.current = null;
    };

    recognition.onend = () => {
      if (!stoppedByUserRef.current && recognitionRef.current === recognition) {
        const sessionFinal = sessionFinalsRef.current;
        if (sessionFinal) {
          const prior = allFinalsRef.current;
          allFinalsRef.current = prior ? prior + " " + sessionFinal : sessionFinal;
          sessionFinalsRef.current = "";
        }

        try {
          recognition.start();
        } catch {
          setIsListening(false);
          if (recognitionRef.current === recognition) recognitionRef.current = null;
        }
      } else {
        const sessionFinal = sessionFinalsRef.current;
        if (sessionFinal) {
          const prior = allFinalsRef.current;
          allFinalsRef.current = prior ? prior + " " + sessionFinal : sessionFinal;
          sessionFinalsRef.current = "";
        }
        setIsListening(false);
        if (recognitionRef.current === recognition) recognitionRef.current = null;
      }
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch (err: any) {
      setError("음성 인식을 시작할 수 없습니다.");
      setIsListening(false);
      recognitionRef.current = null;
    }
  }, [SpeechRecognition, lang]);

  useEffect(() => {
    return () => {
      stoppedByUserRef.current = true;
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch {}
      }
    };
  }, []);

  const transcript = interimTranscript
    ? (finalText ? finalText + " " + interimTranscript : interimTranscript)
    : finalText;

  return {
    isListening,
    transcript,
    interimTranscript,
    error,
    isSupported,
    startListening,
    stopAndSend,
    cancelListening,
  };
}
