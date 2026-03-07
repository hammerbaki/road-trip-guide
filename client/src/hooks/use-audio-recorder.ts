import { useState, useRef, useCallback } from "react";

interface UseAudioRecorderOptions {
  onBeforeStart?: () => Promise<void> | void;
  onResult?: (text: string) => void;
}

interface UseAudioRecorderReturn {
  isRecording: boolean;
  isTranscribing: boolean;
  isSupported: boolean;
  error: string | null;
  startRecording: () => void;
  stopAndSend: () => void;
  cancelRecording: () => void;
}

function getSupportedMimeType(): string {
  if (typeof MediaRecorder === "undefined") return "";
  const candidates = [
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/mp4",
  ];
  for (const mime of candidates) {
    if (MediaRecorder.isTypeSupported(mime)) return mime;
  }
  return "";
}

export function useAudioRecorder(
  options: UseAudioRecorderOptions = {}
): UseAudioRecorderReturn {
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const cancelledRef = useRef(false);
  const onResultRef = useRef(options.onResult);
  const onBeforeStartRef = useRef(options.onBeforeStart);
  onResultRef.current = options.onResult;
  onBeforeStartRef.current = options.onBeforeStart;

  const isSupported =
    typeof navigator !== "undefined" &&
    !!navigator.mediaDevices?.getUserMedia &&
    typeof MediaRecorder !== "undefined" &&
    getSupportedMimeType() !== "";

  const releaseStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }, []);

  const sendToSTT = useCallback(async (blob: Blob, mimeType: string) => {
    setIsTranscribing(true);
    setError(null);
    try {
      const formData = new FormData();
      const ext = mimeType.includes("mp4") ? "mp4" : "webm";
      formData.append("audio", blob, `recording.${ext}`);

      const res = await fetch("/api/stt", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({ message: "음성 변환에 실패했습니다." }));
        throw new Error(errData.message || `STT failed: ${res.status}`);
      }

      const data = await res.json();
      if (data.text && data.text.trim()) {
        onResultRef.current?.(data.text.trim());
      }
    } catch (err: any) {
      setError(err.message || "음성 변환 중 오류가 발생했습니다.");
    } finally {
      setIsTranscribing(false);
    }
  }, []);

  const startRecording = useCallback(async () => {
    if (!isSupported) {
      setError("이 브라우저에서 음성 녹음을 지원하지 않습니다.");
      return;
    }

    setError(null);
    cancelledRef.current = false;
    chunksRef.current = [];

    try {
      if (onBeforeStartRef.current) {
        await onBeforeStartRef.current();
      }
      await new Promise((r) => setTimeout(r, 150));

      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch (firstErr: any) {
        if (firstErr.name === "NotAllowedError") {
          await new Promise((r) => setTimeout(r, 200));
          stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        } else {
          throw firstErr;
        }
      }

      if (cancelledRef.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }

      streamRef.current = stream;
      const mimeType = getSupportedMimeType();

      const recorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      recorder.onstop = () => {
        releaseStream();
        if (cancelledRef.current) {
          chunksRef.current = [];
          return;
        }
        const chunks = chunksRef.current;
        chunksRef.current = [];
        if (chunks.length > 0) {
          const blob = new Blob(chunks, { type: mimeType });
          sendToSTT(blob, mimeType);
        }
      };

      recorder.onerror = () => {
        setError("녹음 중 오류가 발생했습니다.");
        setIsRecording(false);
        releaseStream();
      };

      recorder.start(250);
      setIsRecording(true);
    } catch (err: any) {
      releaseStream();
      const errorMessages: Record<string, string> = {
        NotAllowedError: "마이크 접근이 거부되었습니다. 브라우저 설정에서 마이크를 허용해주세요.",
        NotFoundError: "마이크를 찾을 수 없습니다.",
        NotReadableError: "마이크가 다른 앱에서 사용 중입니다.",
      };
      setError(errorMessages[err.name] || `마이크 오류: ${err.message}`);
    }
  }, [isSupported, releaseStream, sendToSTT]);

  const stopAndSend = useCallback(() => {
    cancelledRef.current = false;
    setIsRecording(false);
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== "inactive"
    ) {
      mediaRecorderRef.current.stop();
    }
    mediaRecorderRef.current = null;
  }, []);

  const cancelRecording = useCallback(() => {
    cancelledRef.current = true;
    setIsRecording(false);
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== "inactive"
    ) {
      mediaRecorderRef.current.stop();
    }
    mediaRecorderRef.current = null;
    releaseStream();
    chunksRef.current = [];
  }, [releaseStream]);

  return {
    isRecording,
    isTranscribing,
    isSupported,
    error,
    startRecording,
    stopAndSend,
    cancelRecording,
  };
}
