import { useChat } from "@ai-sdk/react";
import { ChatInput, VoiceSettings } from "compositions";
import { IconMic, IconMicOff, IconVolume2, IconVolumeX } from "icons";
import { placeholder } from "images";
import {
  AIChatResponse,
  AICodeBlock,
  AIConversation,
  AIConversationBlock,
  AISidebar,
  AIUserMessage,
  IconButton,
  Notification,
  Text,
} from "primitives";
import { useCallback, useEffect, useRef, useState } from "react";
import { useChatVoice, type PersistedMessage } from "hooks";
import "./chatpage.css";

// ── Constants ────────────────────────────────────────────────────────────────

const SESSIONS_KEY = "chatSessions";

// ── Types ───────────────────────────────────────────────────────────────────

/**
 * A persisted chat session.
 * Each session owns its own message history stored in localStorage.
 */
type ChatSession = {
  id: string;
  /** Derived from the first user message; defaults to "New chat". */
  title: string;
  messages: PersistedMessage[];
};

// ── Helpers ──────────────────────────────────────────────────────────────────

/** Derive a sidebar title from the first user message (max 40 chars). */
function deriveTitle(content: string): string {
  return content.length > 40 ? content.slice(0, 40) + "…" : content;
}

/** Load sessions from localStorage, returning [] on any error. */
function loadSessions(): ChatSession[] {
  try {
    const raw = localStorage.getItem(SESSIONS_KEY);
    return raw ? (JSON.parse(raw) as ChatSession[]) : [];
  } catch {
    return [];
  }
}

// ── Component ─────────────────────────────────────────────────────────────────

/**
 * ChatPage
 *
 * Full-page AI chat interface built entirely with SDS-AIR components.
 * Migrated from ai-chatbot-vercel/app/page.tsx.
 *
 * Architecture:
 *   - useChat()      → streaming AI SDK state
 *   - sessions state → multi-session localStorage persistence
 *   - useChatVoice   → SpeechRecognition + SpeechSynthesis
 *   - AISidebar      → session list + slide-out settings menu
 *   - AIConversation → message thread display
 *   - ChatInput      → text + voice input
 *   - VoiceSettings  → TTS config (rendered inside sidebar settings panel)
 */
export function ChatPage() {
  // ── AI SDK state ────────────────────────────────────────────────────────
  const {
    messages,
    append,
    isLoading,
    setMessages,
    error,
  } = useChat({
    /**
     * Point to the Express server started with `npm run server:chat`.
     * Falls back to /api/chat for environments that proxy the request.
     */
    api: import.meta.env.VITE_CHAT_API_URL ?? "/api/chat",
  });

  // ── Local input state ────────────────────────────────────────────────────
  const [inputValue, setInputValue] = useState("");

  // ── Multi-session state ──────────────────────────────────────────────────
  const [sessions, setSessions] = useState<ChatSession[]>(loadSessions);

  /**
   * ID of the currently active session.
   * Empty string means no session is selected (fresh start).
   */
  const [activeSessionId, setActiveSessionId] = useState<string>(() => {
    const saved = loadSessions();
    return saved.length > 0 ? saved[saved.length - 1].id : "";
  });

  // ── Voice ────────────────────────────────────────────────────────────────
  const {
    isListening,
    isSpeaking,
    speechSupported,
    synthesisSupported,
    toggleListening,
    stopListening,
    speakText,
  } = useChatVoice({
    onTranscript: (transcript) => setInputValue(transcript),
  });

  // ── Auto-scroll ──────────────────────────────────────────────────────────
  const messagesEndRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // ── Restore active session on mount ─────────────────────────────────────
  useEffect(() => {
    if (!activeSessionId) return;
    const session = loadSessions().find((s) => s.id === activeSessionId);
    if (session?.messages.length) {
      setMessages(session.messages);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // mount only — setMessages is stable

  // ── Persist sessions to localStorage whenever they change ────────────────
  useEffect(() => {
    localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
  }, [sessions]);

  // ── Sync messages → active session (title + history) ────────────────────
  useEffect(() => {
    if (messages.length === 0) return;

    if (!activeSessionId) {
      // Auto-create a session when the first message arrives
      const id = crypto.randomUUID();
      const firstUser = messages.find((m) => m.role === "user");
      const title = firstUser
        ? deriveTitle(
            typeof firstUser.content === "string" ? firstUser.content : "New chat",
          )
        : "New chat";
      setSessions((prev) => [
        ...prev,
        { id, title, messages: messages as PersistedMessage[] },
      ]);
      setActiveSessionId(id);
    } else {
      setSessions((prev) =>
        prev.map((s) => {
          if (s.id !== activeSessionId) return s;
          const firstUser = messages.find((m) => m.role === "user");
          const title = firstUser
            ? deriveTitle(
                typeof firstUser.content === "string"
                  ? firstUser.content
                  : s.title,
              )
            : s.title;
          return { ...s, title, messages: messages as PersistedMessage[] };
        }),
      );
    }
  }, [messages, activeSessionId]);

  // ── Submit handler ───────────────────────────────────────────────────────
  const handleSubmit = useCallback(async () => {
    const text = inputValue.trim();
    if (!text || isLoading) return;
    if (isListening) stopListening();
    setInputValue("");
    await append({ role: "user", content: text });
  }, [inputValue, isLoading, isListening, stopListening, append]);

  // ── New chat ─────────────────────────────────────────────────────────────
  const handleNewChat = useCallback(() => {
    const id = crypto.randomUUID();
    setSessions((prev) => [...prev, { id, title: "New chat", messages: [] }]);
    setMessages([]);
    setActiveSessionId(id);
    setInputValue("");
  }, [setMessages]);

  // ── Switch session ───────────────────────────────────────────────────────
  const handleSessionSelect = useCallback(
    (id: string) => {
      if (id === activeSessionId) return;
      const session = sessions.find((s) => s.id === id);
      if (!session) return;
      setMessages(session.messages);
      setActiveSessionId(id);
      setInputValue("");
    },
    [sessions, activeSessionId, setMessages],
  );

  // ── Render ───────────────────────────────────────────────────────────────
  return (
    <div className="chat-page">
      {/* ── Sidebar ─────────────────────────────────────────────────────── */}
      {/*
        AISidebar has a fixed height: 800px in its own CSS.
        chatpage.css overrides .chat-page .ai-sidebar { height: 100vh }.
        The settingsContent prop renders VoiceSettings inside the
        slide-out panel opened by the hamburger button.
      */}
      <AISidebar
        title="AI Chatbot"
        userEmail="user@example.com"
        userAvatarSrc={placeholder}
        chatItems={sessions.map((s) => ({
          id: s.id,
          title: s.title,
          isSelected: s.id === activeSessionId,
        }))}
        onNewChat={handleNewChat}
        onChatSelect={handleSessionSelect}
        settingsContent={synthesisSupported ? <VoiceSettings /> : undefined}
      />

      {/* ── Main chat area ───────────────────────────────────────────────── */}
      <main className="chat-main">
        {/* Message list */}
        <div className="chat-messages">
          {messages.length === 0 ? (
            <div className="chat-empty-state">
              <p>Start a conversation or use the microphone to speak</p>
            </div>
          ) : (
            <AIConversation>
              {(messages as PersistedMessage[]).map((message) => {
                if (message.role === "user") {
                  return (
                    <AIConversationBlock key={message.id}>
                      <AIUserMessage>{message.content as string}</AIUserMessage>
                    </AIConversationBlock>
                  );
                }

                if (message.role === "assistant") {
                  const content = message.content as string;
                  // Detect fenced code blocks and render AICodeBlock
                  const codeMatch = content.match(/```(\w+)?\n([\s\S]*?)```/);

                  return (
                    <div key={message.id} className="chat-response-wrapper">
                      {codeMatch ? (
                        <>
                          <AIChatResponse>
                            {content.slice(0, content.indexOf("```")).trim()}
                          </AIChatResponse>
                          <AICodeBlock
                            code={codeMatch[2]}
                            language={codeMatch[1] ?? "plaintext"}
                          />
                        </>
                      ) : (
                        <AIChatResponse>{content}</AIChatResponse>
                      )}

                      {/* TTS speak button */}
                      {synthesisSupported && (
                        <div className="chat-response-speak">
                          <IconButton
                            aria-label={
                              isSpeaking ? "Stop speaking" : "Speak message"
                            }
                            variant="subtle"
                            size="small"
                            onPress={() => speakText(content)}
                          >
                            {isSpeaking ? (
                              <IconVolumeX size="16" />
                            ) : (
                              <IconVolume2 size="16" />
                            )}
                          </IconButton>
                        </div>
                      )}
                    </div>
                  );
                }

                return null;
              })}

              {/* Streaming loading indicator */}
              {isLoading && (
                <AIChatResponse>
                  <span className="chat-loading-dots" aria-label="Loading">
                    <span className="chat-loading-dot" />
                    <span className="chat-loading-dot" />
                    <span className="chat-loading-dot" />
                  </span>
                </AIChatResponse>
              )}

              <div ref={messagesEndRef} />
            </AIConversation>
          )}
        </div>

        {/* Footer: error + input */}
        <footer className="chat-footer">
          {error && (
            <div className="chat-error">
              <Notification variant="alert" isDismissible>
                <Text elementType="p" lineHeight="body">
                  {error.message ?? "An error occurred. Please try again."}
                </Text>
              </Notification>
            </div>
          )}

          <ChatInput
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onSubmit={handleSubmit}
            isSubmitDisabled={isLoading || !inputValue.trim()}
            placeholder="Type your message…"
            onVoiceInput={speechSupported ? toggleListening : undefined}
            onImageUpload={() => {
              /* future: open file picker */
            }}
            onCodeInsert={() => {
              setInputValue((prev) => prev + "\n```\n\n```\n");
            }}
          />

          {/* Mic status indicator */}
          {isListening && (
            <div className="chat-mic-status">
              <IconMic size="16" />
              <Text elementType="span" lineHeight="body">
                Listening… speak now
              </Text>
              <IconButton
                aria-label="Stop listening"
                variant="neutral"
                size="small"
                onPress={stopListening}
              >
                <IconMicOff size="16" />
              </IconButton>
            </div>
          )}
        </footer>
      </main>
    </div>
  );
}