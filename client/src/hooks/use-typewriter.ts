import { useState, useEffect, useRef, useCallback } from "react";

interface UseTypewriterOptions {
  speed?: number;
  onComplete?: () => void;
}

export function useTypewriter(
  text: string,
  enabled: boolean = true,
  options: UseTypewriterOptions = {}
) {
  const { speed = 25, onComplete } = options;
  const [displayText, setDisplayText] = useState(enabled ? "" : text);
  const [isTyping, setIsTyping] = useState(false);
  const indexRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    if (!enabled) {
      setDisplayText(text);
      setIsTyping(false);
      return;
    }

    indexRef.current = 0;
    setDisplayText("");
    setIsTyping(true);

    const tick = () => {
      indexRef.current += 1;
      const current = text.slice(0, indexRef.current);
      setDisplayText(current);

      if (indexRef.current >= text.length) {
        setIsTyping(false);
        onCompleteRef.current?.();
      } else {
        timerRef.current = setTimeout(tick, speed);
      }
    };

    timerRef.current = setTimeout(tick, speed);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [text, enabled, speed]);

  return { displayText, isTyping };
}
