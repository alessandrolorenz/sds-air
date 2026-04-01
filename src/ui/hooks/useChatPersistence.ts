import { useEffect } from "react";

// ── Types ───────────────────────────────────────────────────────────────────

/** Minimal message shape compatible with @ai-sdk/react Message type */
export type PersistedMessage = {
  id: string;
  role: "user" | "assistant" | "system" | "data";
  content: string;
};

export type UseChatPersistenceOptions = {
  /** Live messages array from useChat() */
  messages: PersistedMessage[];
  /**
   * setMessages function from useChat().
   * Used to restore history on mount.
   */
  setMessages: (messages: PersistedMessage[]) => void;
  /**
   * localStorage key to use for chat history.
   * @default "chatHistory"
   */
  storageKey?: string;
};

export type UseChatPersistenceReturn = {
  /**
   * Clears chat history from localStorage and resets useChat state.
   * Unlike the Next.js version, this does NOT require a page reload —
   * it calls setMessages([]) directly.
   */
  clearHistory: () => void;
};

// ── Hook ────────────────────────────────────────────────────────────────────

/**
 * useChatPersistence
 *
 * Loads chat history from localStorage on mount and saves it on every
 * messages update. Provides a clearHistory() function that properly
 * resets useChat state without a page reload.
 *
 * No SSR hydration guard is needed in a Vite SPA — localStorage is always
 * available on the client.
 *
 * @example
 * ```tsx
 * const { messages, setMessages, ...rest } = useChat({ api: "/api/chat" });
 * const { clearHistory } = useChatPersistence({ messages, setMessages });
 * ```
 */
export function useChatPersistence({
  messages,
  setMessages,
  storageKey = "chatHistory",
}: UseChatPersistenceOptions): UseChatPersistenceReturn {
  // ── Load from localStorage on mount ──────────────────────────────────────
  useEffect(() => {
    const saved = localStorage.getItem(storageKey);
    if (!saved) return;

    try {
      const parsed = JSON.parse(saved) as unknown;
      if (
        Array.isArray(parsed) &&
        parsed.length > 0 &&
        typeof (parsed[0] as PersistedMessage).id === "string"
      ) {
        setMessages(parsed as PersistedMessage[]);
      }
    } catch {
      // Ignore malformed JSON — start fresh
      localStorage.removeItem(storageKey);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Run only on mount; setMessages is stable from useChat

  // ── Save to localStorage on every messages update ─────────────────────────
  useEffect(() => {
    if (messages.length > 0) {
      localStorage.setItem(storageKey, JSON.stringify(messages));
    }
  }, [messages, storageKey]);

  // ── clearHistory ──────────────────────────────────────────────────────────
  const clearHistory = () => {
    localStorage.removeItem(storageKey);
    setMessages([]);
  };

  return { clearHistory };
}