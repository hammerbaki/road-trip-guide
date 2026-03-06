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
  const resultRef = useRef("");
  onResultRef.current = onResult;

  const SpeechRecognition =
    typeof window !== "undefined"
      ? (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
      : null;

  const isSupported = !!SpeechRecognition;

  const destroy = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.onstart = null;
      recognitionRef.current.onresult = null;
      recognitionRef.current.onerror = null;
      recognitionRef.current.onend = null;
      try { recognitionRef.current.abort(); } catch {}
      recognitionRef.current = null;
    }
  }, []);

  const cancelListening = useCallback(() => {
    destroy();
    resultRef.current = "";
    setIsListening(false);
    setFinalText("");
    setInterimTranscript("");
  }, [destroy]);

  const stopAndSend = useCallback(() => {
    destroy();
    const text = resultRef.current.trim();
    resultRef.current = "";
    setIsListening(false);
    setInterimTranscript("");
    if (text) {
      console.log("[STT] 전송 완료 (수동 중지):", text);
      setFinalText(text);
      onResultRef.current?.(text);
    }
  }, [destroy]);

  const startListening = useCallback(() => {
    if (!SpeechRecognition) {
      setError("이 브라우저에서 음성 인식을 지원하지 않습니다.");
      return;
    }

    destroy();

    setIsListening(false);
    setError(null);
    setFinalText("");
    setInterimTranscript("");
    resultRef.current = "";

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
        if (event.results[i].isFinal) {
          const text = event.results[i][0].transcript;
          resultRef.current = resultRef.current
            ? resultRef.current + " " + text
            : text;
          setFinalText(resultRef.current);
        }
      }
    };

    rec.onerror = (event: any) => {
      console.warn("[SpeechRecognition] onerror:", event.error);
      if (event.error === "no-speech" || event.error === "aborted") {
        setIsListening(false);
        recognitionRef.current = null;
        return;
      }
      const errorMessages: Record<string, string> = {
        "not-allowed": "마이크 접근이 거부되었습니다. 브라우저 설정에서 마이크를 허용해주세요.",
        "audio-capture": "마이크를 찾을 수 없습니다.",
        network: "네트워크 오류가 발생했습니다.",
      };
      setError(errorMessages[event.error] || `음성 인식 오류: ${event.error}`);
      setIsListening(false);
      recognitionRef.current = null;
    };

    rec.onend = () => {
      recognitionRef.current = null;
      setIsListening(false);
      setInterimTranscript("");
      const text = resultRef.current.trim();
      resultRef.current = "";
      if (text) {
        console.log("[STT] 전송 완료:", text);
        setFinalText(text);
        onResultRef.current?.(text);
      }
    };

    recognitionRef.current = rec;
    try {
      rec.start();
    } catch (err: any) {
      setError("음성 인식을 시작할 수 없습니다.");
      setIsListening(false);
      recognitionRef.current = null;
    }
  }, [SpeechRecognition, lang, destroy]);

  useEffect(() => {
    return () => {
      destroy();
    };
  }, [destroy]);

  return {
    isListening,
    transcript: finalText,
    interimTranscript,
    error,
    isSupported,
    startListening,
    stopAndSend,
    cancelListening,
  };
}
