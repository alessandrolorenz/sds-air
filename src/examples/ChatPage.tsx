import { useChat } from "@ai-sdk/react";
import { ChatInput, VoiceSettings } from "compositions";
import { IconMic, IconMicOff, IconTrash, IconVolume2, IconVolumeX } from "icons";
import { placeholder } from "images";
import {
  AIChatResponse,
  AICodeBlock,
  AIConversation,
  AIConversationBlock,
  AIUserMessage,
  Avatar,
  Button,
  IconButton,
  Notification,
  Text,
  TextStrong,
} from "primitives";
import { useCallback, useEffect, useRef, useState } from "react";
import { useChatPersistence, useChatVoice, type PersistedMessage } from "hooks";
import "./chatpage.css";

// ── Types ───────────────────────────────────────────────────────────────────

/**
 * Chat history item for the sidebar.
 * In a real app this would come from a database or context.
 */
type ChatSession = {
  id: string;
  title: string;
};

// ── Helpers ──────────────────────────────────────────────────────────────────

/** Derive a sidebar title from the first user message */
function deriveTitle(content: string): string {
  return content.length > 40 ? content.slice(0, 40) + "…" : content;
}

// ── ChatSidebar sub-component ─────────────────────────────────────────────────

type ChatSidebarProps = {
  sessions: ChatSession[];
  activeSessionId: string;
  onSessionSelect: (id: string) => void;
  onNewChat: () => void;
};

/**
 * ChatSidebar
 *
 * Renders the left-hand navigation panel: title, new-chat action, session
 * history list, and a footer with the current user's avatar and email.
 *
 * Extracted from ChatPage for readability and future reuse.
 * Uses the underlying sidebar structure directly (instead of the AISidebar
 * primitive) so it can fill 100vh rather than the component's fixed 800px.
 */
function ChatSidebar({
  sessions,
  activeSessionId,
  onSessionSelect,
  onNewChat,
}: ChatSidebarProps) {
  return (
    <aside className="ai-sidebar">
      <div className="ai-sidebar-content">
        <div className="ai-sidebar-header">
          <TextStrong elementType="span" className="ai-sidebar-title">
            AI Chatbot
          </TextStrong>
          <IconButton
            aria-label="New chat"
            variant="subtle"
            size="medium"
            onPress={onNewChat}
          >
            <IconTrash size="16" />
          </IconButton>
        </div>

        <div className="ai-sidebar-history">
          <div className="ai-sidebar-history-label">
            <Text elementType="span" lineHeight="body">
              Chats
            </Text>
          </div>
          <div className="ai-sidebar-history-list">
            {sessions.length === 0 ? (
              <Text elementType="p" lineHeight="body">
                No chats yet
              </Text>
            ) : (
              sessions.map((session) => {
                const isActive = session.id === activeSessionId;
                return (
                  <button
                    key={session.id}
                    type="button"
                    className={`ai-sidebar-chat-item${
                      isActive ? " ai-sidebar-chat-item--selected" : ""
                    }`}
                    onClick={() => onSessionSelect(session.id)}
                    aria-current={isActive ? "page" : undefined}
                  >
                    <Text elementType="span" lineHeight="body">
                      {session.title}
                    </Text>
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>

      <div className="ai-sidebar-footer">
        {/* Avatar replaces the raw <img> to leverage SDS-AIR token-based
            sizing and shape handling instead of inline styles. */}
        <Avatar
          src={placeholder}
          alt="User avatar"
          size="small"
          className="ai-sidebar-footer-avatar"
        />
        <Text elementType="span" lineHeight="body">
          user@example.com
        </Text>
      </div>
    </aside>
  );
}

// ── Component ─────────────────────────────────────────────────────────────────

/**
 * ChatPage
 *
 * Full-page AI chat interface built entirely with SDS-AIR components.
 * Migrated from ai-chatbot-vercel/app/page.tsx.
 *
 * Architecture:
 *   - useChat()           → streaming AI SDK state
 *   - useChatPersistence  → localStorage save/load
 *   - useChatVoice        → SpeechRecognition + SpeechSynthesis
 *   - AISidebar           → chat history navigation
 *   - AIConversation      → message thread display
 *   - ChatInput           → text + voice input
 *   - VoiceSettings       → TTS configuration dialog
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

  // ── Local input state (controlled by ChatInput) ─────────────────────────
  const [inputValue, setInputValue] = useState("");

  // ── Chat sessions (sidebar history) ─────────────────────────────────────
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string>("");

  // ── Persistence ──────────────────────────────────────────────────────────
  const { clearHistory } = useChatPersistence({ messages, setMessages });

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

  // ── Sidebar session list — derived from messages ─────────────────────────
  useEffect(() => {
    const firstUser = messages.find((m: PersistedMessage) => m.role === "user");
    if (firstUser) {
      const title = deriveTitle(
        typeof firstUser.content === "string" ? firstUser.content : "",
      );
      setSessions([{ id: "1", title }]);
      setActiveSessionId("1");
    } else {
      setSessions([]);
      setActiveSessionId("");
    }
  }, [messages]);

  // ── Submit handler ───────────────────────────────────────────────────────
  const handleSubmit = useCallback(async () => {
    const text = inputValue.trim();
    if (!text || isLoading) return;

    // Stop mic if active before sending
    if (isListening) stopListening();

    setInputValue("");
    await append({ role: "user", content: text });
  }, [inputValue, isLoading, isListening, stopListening, append]);

  // ── Clear / new chat ─────────────────────────────────────────────────────
  const handleClearChat = useCallback(() => {
    clearHistory();
    setInputValue("");
    setSessions([]);
    setActiveSessionId("");
  }, [clearHistory]);

  /**
   * handleNewChat is kept separate from handleClearChat so future
   * implementations can diverge (e.g. create a new session without
   * destroying history).
   */
  const handleNewChat = useCallback(() => {
    handleClearChat();
  }, [handleClearChat]);

  // ── Render ───────────────────────────────────────────────────────────────
  return (
    <div className="chat-page">
      {/* ── Sidebar ─────────────────────────────────────────────────────── */}
      <ChatSidebar
        sessions={sessions}
        activeSessionId={activeSessionId}
        onSessionSelect={setActiveSessionId}
        onNewChat={handleNewChat}
      />

      {/* ── Main chat area ───────────────────────────────────────────────── */}
      <main className="chat-main">
        {/* Header */}
        <header className="chat-header">
          <h1 className="chat-header-title">AI Chat with Voice</h1>
          <div className="chat-header-actions">
            {synthesisSupported && <VoiceSettings />}
            <Button
              variant="neutral"
              size="small"
              onPress={handleClearChat}
            >
              Clear Chat
            </Button>
          </div>
        </header>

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
                  const codeMatch = content.match(
                    /```(\w+)?\n([\s\S]*?)```/,
                  );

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