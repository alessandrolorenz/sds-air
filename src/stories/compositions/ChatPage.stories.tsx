import type { Meta, StoryObj } from "@storybook/react";
import {
  AIChatResponse,
  AICodeBlock,
  AIConversation,
  AIConversationBlock,
  AIUserMessage,
  Button,
  IconButton,
  Notification,
  Text,
  TextStrong,
} from "primitives";
import { ChatInput, VoiceSettings } from "compositions";
import { IconMic, IconTrash, IconVolume2 } from "icons";
import { placeholder } from "images";

// ── Sample data ─────────────────────────────────────────────────────────────

const sampleCode = `import React, { useState, useEffect } from "react";

export default function AnalogClock() {
  const [time, setTime] = useState({ h: 0, m: 0, s: 0 });

  useEffect(() => {
    const id = setInterval(() => {
      const now = new Date();
      setTime({ h: now.getHours(), m: now.getMinutes(), s: now.getSeconds() });
    }, 1000);
    return () => clearInterval(id);
  }, []);

  return <div>{time.h}:{time.m}:{time.s}</div>;
}`;

// ── Meta ─────────────────────────────────────────────────────────────────────

const meta: Meta = {
  title: "SDS Compositions/ChatPage",
  parameters: { layout: "fullscreen" },
};
export default meta;

// ── Shared layout shell ──────────────────────────────────────────────────────

function ChatShell({
  messages,
  inputValue = "",
  isLoading = false,
  showError = false,
}: {
  messages: Array<{ id: string; role: "user" | "assistant"; content: string }>;
  inputValue?: string;
  isLoading?: boolean;
  showError?: boolean;
}) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "row",
        height: "100vh",
        overflow: "hidden",
        width: "100%",
      }}
    >
      {/* Sidebar */}
      <aside className="ai-sidebar" style={{ height: "100vh" }}>
        <div className="ai-sidebar-content">
          <div className="ai-sidebar-header">
            <TextStrong elementType="span" className="ai-sidebar-title">
              AI Chatbot
            </TextStrong>
            <IconButton
              aria-label="New chat"
              variant="subtle"
              size="medium"
              onPress={() => {}}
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
              {messages.some((m) => m.role === "user") ? (
                <button
                  type="button"
                  className="ai-sidebar-chat-item ai-sidebar-chat-item--selected"
                  aria-current="true"
                >
                  <Text elementType="span" lineHeight="body">
                    {messages.find((m) => m.role === "user")?.content.slice(0, 40)}…
                  </Text>
                </button>
              ) : (
                <Text elementType="p" lineHeight="body">
                  No chats yet
                </Text>
              )}
            </div>
          </div>
        </div>
        <div className="ai-sidebar-footer">
          <img
            src={placeholder}
            alt="User avatar"
            style={{ width: 24, height: 24, borderRadius: "50%" }}
          />
          <Text elementType="span" lineHeight="body">
            user@example.com
          </Text>
        </div>
      </aside>

      {/* Main */}
      <main
        style={{
          background: "var(--sds-color-background-default-default)",
          display: "flex",
          flex: 1,
          flexDirection: "column",
          minWidth: 0,
          overflow: "hidden",
        }}
      >
        {/* Header */}
        <header
          style={{
            alignItems: "center",
            borderBottom:
              "var(--sds-size-stroke-border) solid var(--sds-color-border-default-default)",
            display: "flex",
            flexShrink: 0,
            gap: "var(--sds-size-space-400)",
            justifyContent: "space-between",
            padding: "var(--sds-size-space-400) var(--sds-size-space-600)",
          }}
        >
          <h1
            style={{
              color: "var(--sds-color-text-default-default)",
              font: "var(--sds-font-body-strong)",
              margin: 0,
            }}
          >
            AI Chat with Voice
          </h1>
          <div style={{ alignItems: "center", display: "flex", gap: "var(--sds-size-space-200)" }}>
            <VoiceSettings />
            <Button variant="neutral" size="small" onPress={() => {}}>
              Clear Chat
            </Button>
          </div>
        </header>

        {/* Messages */}
        <div
          style={{
            flex: 1,
            overflowY: "auto",
            padding: "var(--sds-size-space-600)",
          }}
        >
          {messages.length === 0 ? (
            <div
              style={{
                alignItems: "center",
                color: "var(--sds-color-text-default-tertiary)",
                display: "flex",
                font: "var(--sds-font-body-base)",
                height: "100%",
                justifyContent: "center",
              }}
            >
              <p>Start a conversation or use the microphone to speak</p>
            </div>
          ) : (
            <AIConversation>
              {messages.map((message) => {
                if (message.role === "user") {
                  return (
                    <AIConversationBlock key={message.id}>
                      <AIUserMessage>{message.content}</AIUserMessage>
                    </AIConversationBlock>
                  );
                }
                const codeMatch = message.content.match(/```(\w+)?\n([\s\S]*?)```/);
                return (
                  <div key={message.id} style={{ position: "relative" }}>
                    {codeMatch ? (
                      <>
                        <AIChatResponse>
                          {message.content.slice(0, message.content.indexOf("```")).trim()}
                        </AIChatResponse>
                        <AICodeBlock code={codeMatch[2]} language={codeMatch[1] ?? "plaintext"} />
                      </>
                    ) : (
                      <AIChatResponse>{message.content}</AIChatResponse>
                    )}
                    <div style={{ position: "absolute", right: 0, top: 0 }}>
                      <IconButton
                        aria-label="Speak message"
                        variant="subtle"
                        size="small"
                        onPress={() => {}}
                      >
                        <IconVolume2 size="16" />
                      </IconButton>
                    </div>
                  </div>
                );
              })}

              {isLoading && (
                <AIChatResponse>
                  <span aria-label="Loading">…</span>
                </AIChatResponse>
              )}
            </AIConversation>
          )}
        </div>

        {/* Footer */}
        <footer
          style={{
            borderTop:
              "var(--sds-size-stroke-border) solid var(--sds-color-border-default-default)",
            display: "flex",
            flexDirection: "column",
            flexShrink: 0,
            gap: "var(--sds-size-space-300)",
            padding: "var(--sds-size-space-400) var(--sds-size-space-600)",
          }}
        >
          {showError && (
            <Notification variant="alert" isDismissible>
              <Text elementType="p" lineHeight="body">
                Failed to connect to the AI server. Check your API key and server.
              </Text>
            </Notification>
          )}

          <ChatInput
            value={inputValue}
            onChange={() => {}}
            onSubmit={() => {}}
            isSubmitDisabled={isLoading || !inputValue.trim()}
            placeholder="Type your message…"
            onVoiceInput={() => {}}
            onImageUpload={() => {}}
            onCodeInsert={() => {}}
            style={{ width: "100%" }}
          />
        </footer>
      </main>
    </div>
  );
}

// ── Stories ──────────────────────────────────────────────────────────────────

/** Empty state — no messages yet */
export const StoryEmpty: StoryObj = {
  name: "Empty State",
  render: () => <ChatShell messages={[]} />,
};

/** Active conversation with user + assistant messages */
export const StoryConversation: StoryObj = {
  name: "Active Conversation",
  render: () => (
    <ChatShell
      messages={[
        {
          id: "1",
          role: "user",
          content: "Hey! Write me a script for building an Analog Clock.",
        },
        {
          id: "2",
          role: "assistant",
          content:
            "Sure! Here is a TypeScript code block for your Analog Clock project.\n\n```typescript\n" +
            sampleCode +
            "\n```",
        },
        {
          id: "3",
          role: "user",
          content: "Can you make it use London time?",
        },
        {
          id: "4",
          role: "assistant",
          content:
            "Of course! Just change the time extraction to use the Europe/London timezone.",
        },
      ]}
    />
  ),
};

/** Loading / streaming state */
export const StoryLoading: StoryObj = {
  name: "Streaming Response",
  render: () => (
    <ChatShell
      messages={[
        {
          id: "1",
          role: "user",
          content: "Write me a React component for a loading spinner.",
        },
      ]}
      isLoading
    />
  ),
};

/** Error state */
export const StoryError: StoryObj = {
  name: "Error State",
  render: () => (
    <ChatShell
      messages={[
        { id: "1", role: "user", content: "Hello!" },
      ]}
      showError
    />
  ),
};

/** Input with text */
export const StoryWithInput: StoryObj = {
  name: "Input With Text",
  render: () => (
    <ChatShell
      messages={[]}
      inputValue="How do I center a div in CSS?"
    />
  ),
};

/** Mic active indicator */
export const StoryMicActive: StoryObj = {
  name: "Mic Active",
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--sds-size-space-400)", padding: "var(--sds-size-space-600)" }}>
      <Text elementType="p" lineHeight="body">
        When the mic is active, a status bar appears below the ChatInput:
      </Text>
      <ChatInput
        value="Listening transcript appears here…"
        onChange={() => {}}
        onSubmit={() => {}}
        onVoiceInput={() => {}}
        style={{ width: "100%" }}
      />
      <div style={{ alignItems: "center", display: "flex", gap: "var(--sds-size-space-200)" }}>
        <IconMic size="16" />
        <Text elementType="span" lineHeight="body">
          Listening… speak now
        </Text>
      </div>
    </div>
  ),
};