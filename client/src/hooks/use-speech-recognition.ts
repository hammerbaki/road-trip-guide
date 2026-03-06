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

function destroyRecognition(ref: { current: any }) {
  if (ref.current) {
    ref.current.onstart = null;
    ref.current.onresult = null;
    ref.current.onerror = null;
    ref.current.onend = null;
    try { ref.current.abort(); } catch {}
    ref.current = null;
  }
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
  const accumulatedRef = useRef("");
  const stoppedByUserRef = useRef(false);
  onResultRef.current = onResult;

  const SpeechRecognition =
    typeof window !== "undefined"
      ? (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
      : null;

  const isSupported = !!SpeechRecognition;

  const cleanup = useCallback(() => {
    destroyRecognition(recognitionRef);
    setIsListening(false);
    setInterimTranscript("");
  }, []);

  const cancelListening = useCallback(() => {
    stoppedByUserRef.current = true;
    cleanup();
    setFinalText("");
    accumulatedRef.current = "";
  }, [cleanup]);

  const stopAndSend = useCallback(() => {
    stoppedByUserRef.current = true;
    const result = accumulatedRef.current.trim();
    accumulatedRef.current = "";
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

    destroyRecognition(recognitionRef);

    setIsListening(false);
    setError(null);
    setFinalText("");
    setInterimTranscript("");
    accumulatedRef.current = "";
    stoppedByUserRef.current = false;

    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach(track => track.stop());
      } catch (err) {
        console.warn("[SpeechRecognition] 마이크 세션 전환 실패:", err);
      }
    }

    function createAndStart() {
      const rec = new SpeechRecognition();
      rec.lang = lang;
      rec.continuous = false;
      rec.interimResults = false;
      rec.maxAlternatives = 1;

      rec.onstart = () => {
        setIsListening(true);
      };

      rec.onresult = (event: any) => {
        for (let i = 0; i < event.results.length; i++) {
          const result = event.results[i];
          if (result.isFinal) {
            const text = result[0].transcript;
            accumulatedRef.current = accumulatedRef.current
              ? accumulatedRef.current + " " + text
              : text;
            setFinalText(accumulatedRef.current);
          }
        }
      };

      rec.onerror = (event: any) => {
        console.warn("[SpeechRecognition] onerror:", event.error);
        if (event.error === "no-speech") {
          return;
        }
        if (event.error === "aborted") {
          setIsListening(false);
          if (recognitionRef.current === rec) recognitionRef.current = null;
          return;
        }
        const errorMessages: Record<string, string> = {
          "not-allowed": "마이크 접근이 거부되었습니다. 브라우저 설정에서 마이크를 허용해주세요.",
          "audio-capture": "마이크를 찾을 수 없습니다.",
          network: "네트워크 오류가 발생했습니다.",
        };
        setError(errorMessages[event.error] || `음성 인식 오류: ${event.error}`);
        setIsListening(false);
        if (recognitionRef.current === rec) recognitionRef.current = null;
      };

      rec.onend = () => {
        if (!stoppedByUserRef.current && recognitionRef.current === rec) {
          destroyRecognition(recognitionRef);
          try {
            createAndStart();
          } catch {
            setIsListening(false);
            recognitionRef.current = null;
          }
        } else {
          setIsListening(false);
          if (recognitionRef.current === rec) recognitionRef.current = null;
        }
      };

      recognitionRef.current = rec;
      rec.start();
    }

    try {
      createAndStart();
    } catch (err: any) {
      setError("음성 인식을 시작할 수 없습니다.");
      setIsListening(false);
      recognitionRef.current = null;
    }
  }, [SpeechRecognition, lang]);

  useEffect(() => {
    return () => {
      stoppedByUserRef.current = true;
      destroyRecognition(recognitionRef);
    };
  }, []);

  const transcript = finalText;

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
