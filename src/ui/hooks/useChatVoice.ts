import { useEffect, useRef, useState } from "react";

// ── Types ───────────────────────────────────────────────────────────────────

export type UseChatVoiceOptions = {
  /**
   * Called with the live transcript every time the speech recognition
   * result fires. Use this to update the chat input value.
   */
  onTranscript?: (transcript: string) => void;
};

export type UseChatVoiceReturn = {
  /** Whether the microphone is currently recording */
  isListening: boolean;
  /** Whether TTS is currently speaking */
  isSpeaking: boolean;
  /** Whether the browser supports SpeechRecognition */
  speechSupported: boolean;
  /** Whether the browser supports SpeechSynthesis */
  synthesisSupported: boolean;
  /** Start speech recognition */
  startListening: () => void;
  /** Stop speech recognition */
  stopListening: () => void;
  /** Toggle speech recognition on/off */
  toggleListening: () => void;
  /**
   * Speak the given text using SpeechSynthesis.
   * If already speaking, cancels the current utterance.
   * Reads voice settings from localStorage key "voiceSettings".
   */
  speakText: (text: string) => void;
};

// ── Hook ────────────────────────────────────────────────────────────────────

/**
 * useChatVoice
 *
 * Encapsulates browser Web Speech API (SpeechRecognition + SpeechSynthesis)
 * for use alongside useChat() from @ai-sdk/react.
 *
 * Browser compatibility:
 *   SpeechRecognition — Chrome/Edge (native), Safari (webkitSpeechRecognition)
 *   SpeechSynthesis   — Chrome, Edge, Firefox, Safari
 *
 * @example
 * ```tsx
 * const { isListening, toggleListening, speakText } = useChatVoice({
 *   onTranscript: (text) => setInputValue(text),
 * });
 * ```
 */
export function useChatVoice({
  onTranscript,
}: UseChatVoiceOptions = {}): UseChatVoiceReturn {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [synthesisSupported, setSynthesisSupported] = useState(false);

  // Hold the active SpeechRecognition instance across renders
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null);

  // Detect browser support on mount (client-side only)
  useEffect(() => {
    setSpeechSupported(
      "SpeechRecognition" in window || "webkitSpeechRecognition" in window,
    );
    setSynthesisSupported("speechSynthesis" in window);
  }, []);

  // ── SpeechRecognition ─────────────────────────────────────────────────────

  const startListening = () => {
    if (!speechSupported) return;

    // Resolve the vendor-prefixed constructor
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const SpeechRecognitionAPI: new () => any =
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (window as any).SpeechRecognition ??
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (window as any).webkitSpeechRecognition;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const recognition: any = new SpeechRecognitionAPI();
    recognition.continuous = true;
    recognition.interimResults = true;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onresult = (event: any) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const transcript = Array.from(event.results as any[])
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        .map((result: any) => result[0].transcript as string)
        .join("");
      onTranscript?.(transcript);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.onerror = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
    setIsListening(true);
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-call
      recognitionRef.current.stop();
      recognitionRef.current = null;
      setIsListening(false);
    }
  };

  const toggleListening = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  // ── SpeechSynthesis ───────────────────────────────────────────────────────

  const speakText = (text: string) => {
    if (!synthesisSupported) return;

    // If already speaking, cancel and return (toggle off)
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);

    // Apply saved voice settings from localStorage
    const savedSettings = localStorage.getItem("voiceSettings");
    if (savedSettings) {
      try {
        const { voice, rate, pitch, volume } = JSON.parse(savedSettings) as {
          voice?: string;
          rate?: number;
          pitch?: number;
          volume?: number;
        };

        if (voice) {
          const voices = window.speechSynthesis.getVoices();
          const selectedVoice = voices.find((v) => v.name === voice);
          if (selectedVoice) utterance.voice = selectedVoice;
        }
        if (rate !== undefined) utterance.rate = rate;
        if (pitch !== undefined) utterance.pitch = pitch;
        if (volume !== undefined) utterance.volume = volume;
      } catch {
        // Ignore malformed settings
      }
    }

    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  return {
    isListening,
    isSpeaking,
    speechSupported,
    synthesisSupported,
    startListening,
    stopListening,
    toggleListening,
    speakText,
  };
}