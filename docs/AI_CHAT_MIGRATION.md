
# AI Chat Migration Guide: ai-chatbot-vercel → sds-air

> **Purpose**: Complete technical reference for migrating the Next.js 15 / shadcn-ui AI chatbot with voice capabilities into the SDS-AIR Vite design system.

---

## Table of Contents

1. [What Was Built](#1-what-was-built)
2. [Architecture Overview](#2-architecture-overview)
3. [File Inventory](#3-file-inventory)
4. [Quick Start](#4-quick-start)
5. [Core Chat Logic (ai-chatbot-vercel Analysis)](#5-core-chat-logic-ai-chatbot-vercel-analysis)
6. [Voice Capabilities Analysis](#6-voice-capabilities-analysis)
7. [SDS-AIR Component Inventory](#7-sds-air-component-inventory)
8. [Component Mapping Table](#8-component-mapping-table)
9. [API Layer](#9-api-layer)
10. [State Management](#10-state-management)
11. [UI Layer](#11-ui-layer)
12. [Voice Integration](#12-voice-integration)
13. [Streaming & Loading States](#13-streaming--loading-states)
14. [Error Handling](#14-error-handling)
15. [localStorage Persistence](#15-localstorage-persistence)
16. [Architectural Differences](#16-architectural-differences)
17. [Potential Conflicts & Gotchas](#17-potential-conflicts--gotchas)

---

## 1. What Was Built

A full-page AI chat interface inside `sds-air` that:

- Streams responses from `gpt-4o` via the Vercel AI SDK
- Uses SDS-AIR components exclusively (`AIConversation`, `ChatInput`, `AISidebar`, `VoiceSettings`, etc.)
- Persists conversation history to `localStorage`
- Supports microphone input via the Web Speech API (`SpeechRecognition`)
- Supports text-to-speech via the Web Speech API (`SpeechSynthesis`)
- Provides a configurable voice settings dialog
- Shows 6 Storybook stories for visual testing without a live API

---

## 2. Architecture Overview

```
Browser (Vite SPA)                    Server (Express)
┌─────────────────────────────┐       ┌──────────────────────────────┐
│  ChatPage.tsx               │       │  server/chat-server.mjs      │
│  ├── useChat()              │──────▶│  POST /api/chat              │
│  │   └── @ai-sdk/react      │◀──────│  streamText(openai("gpt-4o"))│
│  ├── useChatPersistence()   │       │  .pipeDataStreamToResponse() │
│  │   └── localStorage       │       └──────────────────────────────┘
│  ├── useChatVoice()         │
│  │   ├── SpeechRecognition  │
│  │   └── SpeechSynthesis    │
│  └── SDS-AIR Components     │
│      ├── AIConversation     │
│      ├── ChatInput          │
│      ├── AISidebar          │
│      └── VoiceSettings      │
└─────────────────────────────┘
```

### Data Flow

```
User types / speaks
  → ChatInput.onSubmit()
    → append({ role: "user", content })   ← useChat
      → POST /api/chat { messages }
        → streamText streams tokens
          → useChat appends assistant message token-by-token
            → useChatPersistence saves to localStorage
              → AIConversation re-renders
                → messagesEndRef scrolls into view
```

---

## 3. File Inventory

### New Files

| Path | Description |
|---|---|
| `server/chat-server.mjs` | Express streaming API server |
| `src/types/speech.d.ts` | TypeScript declarations for Web Speech API |
| `src/ui/hooks/useChatVoice.ts` | SpeechRecognition + SpeechSynthesis hook |
| `src/ui/hooks/useChatPersistence.ts` | localStorage save/load hook |
| `src/ui/compositions/Chat/VoiceSettings.tsx` | Voice settings dialog component |
| `src/ui/compositions/Chat/voicesettings.css` | VoiceSettings styles |
| `src/examples/ChatPage.tsx` | Main chat page component |
| `src/examples/chatpage.css` | ChatPage layout styles |
| `src/stories/compositions/ChatPage.stories.tsx` | 6 Storybook stories |

### Modified Files

| Path | Change |
|---|---|
| `package.json` | Added `ai`, `@ai-sdk/openai`, `@ai-sdk/react`, `express`, `cors`; added server scripts |
| `.env` | Added `OPENAI_API_KEY`, `PORT`, `ALLOWED_ORIGIN`, `VITE_CHAT_API_URL` |
| `src/ui/hooks/index.ts` | Exported `useChatVoice`, `useChatPersistence` |
| `src/ui/compositions/Chat/index.ts` | Exported `VoiceSettings` |
| `src/App.tsx` | Added `ChatPage` with `SHOW_CHAT` toggle flag |

---

## 4. Quick Start

### Prerequisites

- Node.js 18+
- An OpenAI API key

### Setup

```bash
cd sds-air

# 1. Install dependencies (already done if you ran npm install)
npm install

# 2. Configure environment
# Edit .env and set your OpenAI API key:
#   OPENAI_API_KEY=sk-...your-key-here...
```

### Running

**Terminal 1 — Chat API server:**
```bash
npm run server:chat:dev
# ✅ Chat server running on http://localhost:3001
#    POST http://localhost:3001/api/chat
```

**Terminal 2 — Vite dev server:**
```bash
npm run app:dev
# → http://localhost:8000
```

**Activate the ChatPage** — open `src/App.tsx` and set:
```ts
const SHOW_CHAT = true;
```

**Storybook** (no server needed):
```bash
npm run storybook
# → http://localhost:6006 → SDS Compositions / ChatPage
```

### Port conflict resolution

If port 3001 is already in use:
```bash
npx kill-port 3001
# or change PORT=3002 in .env (and update VITE_CHAT_API_URL accordingly)
```

---

## 5. Core Chat Logic (ai-chatbot-vercel Analysis)

### `useChat()` Hook

From `@ai-sdk/react`, used in `ai-chatbot-vercel/app/page.tsx`:

```ts
const { messages, input, handleInputChange, handleSubmit, isLoading } = useChat()
```

| Return Value | Type | Purpose |
|---|---|---|
| `messages` | `Message[]` | All conversation messages |
| `input` | `string` | Controlled text input value |
| `handleInputChange` | `(e: ChangeEvent) => void` | Updates `input` |
| `handleSubmit` | `(e: FormEvent) => void` | Sends to API |
| `isLoading` | `boolean` | Streaming in-flight flag |
| `setMessages` | `(m: Message[]) => void` | Not destructured in original — needed for history restore |
| `append` | `(m: Message) => Promise<...>` | Not used in original — preferred in SPA context |

### Streaming API Route (`route.ts`)

```ts
export const maxDuration = 30  // Vercel function timeout (seconds)

export async function POST(req: Request) {
  const { messages } = await req.json()
  const result = streamText({
    model: openai("gpt-4o"),
    messages,
  })
  return result.toDataStreamResponse()
}
```

Key points:
- `maxDuration` is Vercel-specific — has no effect in Express
- `toDataStreamResponse()` produces the wire format `useChat` expects
- In Express, use `result.pipeDataStreamToResponse(res)` instead

### Message Structure

```ts
interface Message {
  id: string        // Auto-generated by useChat
  role: "user" | "assistant" | "system" | "data"
  content: string
}
```

### `clearHistory` Limitation in Original

```ts
// Original — required full page reload to reset useChat state
const clearHistory = () => {
  localStorage.removeItem("chatHistory")
  setChatHistory([])
  window.location.reload()  // ← workaround
}
```

**Fixed in sds-air** — `useChatPersistence.clearHistory()` calls `setMessages([])` directly.

---

## 6. Voice Capabilities Analysis

### SpeechRecognition

```ts
// startListening()
const SpeechRecognitionAPI = window.SpeechRecognition ?? window.webkitSpeechRecognition
const recognition = new SpeechRecognitionAPI()
recognition.continuous = true
recognition.interimResults = true
recognition.onresult = (event) => {
  const transcript = Array.from(event.results)
    .map(r => r[0].transcript).join("")
  // → inject into input
}
recognition.start()
```

### SpeechSynthesis

```ts
// speakText(text)
const utterance = new SpeechSynthesisUtterance(text)
// Apply settings from localStorage("voiceSettings")
const { voice, rate, pitch, volume } = JSON.parse(localStorage.getItem("voiceSettings"))
utterance.voice = voices.find(v => v.name === voice)
utterance.rate = rate    // 0.5–2, default 1
utterance.pitch = pitch  // 0.5–2, default 1
utterance.volume = volume // 0–1, default 1
window.speechSynthesis.speak(utterance)
```

### localStorage Keys

| Key | Content | Written by | Read by |
|---|---|---|---|
| `"chatHistory"` | `Message[]` JSON | `useChatPersistence` on every update | `useChatPersistence` on mount |
| `"voiceSettings"` | `{ voice, rate, pitch, volume }` | `VoiceSettings.saveSettings()` | `useChatVoice.speakText()` on every utterance |

### Browser Compatibility

| Feature | Chrome/Edge | Firefox | Safari |
|---|---|---|---|
| `SpeechRecognition` | ✅ | ❌ | ✅ (`webkit`) |
| `SpeechSynthesis` | ✅ | ✅ | ✅ |
| `getVoices()` async | `onvoiceschanged` | `onvoiceschanged` | May be synchronous |

---

## 7. SDS-AIR Component Inventory

### AIChat Primitives (`src/ui/primitives/AIChat/AIChat.tsx`)

#### `AIConversation`
```tsx
type AIConversationProps = ComponentPropsWithoutRef<"div"> & {
  children: ReactNode  // AIConversationBlock | AIChatResponse | AICodeBlock
}
```
Root container. Vertical flex column, `gap: 24px`, `max-width: 804px`.

#### `AIConversationBlock`
```tsx
type AIConversationBlockProps = ComponentPropsWithoutRef<"div"> & {
  children: ReactNode  // One or more AIUserMessage
}
```
Right-aligns user messages (`align-items: flex-end`).

#### `AIUserMessage`
```tsx
type AIUserMessageProps = ComponentPropsWithoutRef<"div"> & {
  children: ReactNode
}
```
User bubble. Background: `#F5F5F5` (gray, not blue). Max-width: `480px`.

#### `AIChatResponse`
```tsx
type AIChatResponseProps = ComponentPropsWithoutRef<"div"> & {
  icon?: ReactNode   // Optional 20×20 AI logo
  children: ReactNode
}
```
AI response row. No background fill. Max-width: `560px`.

#### `AICodeBlock`
```tsx
type AICodeBlockProps = ComponentPropsWithoutRef<"div"> & {
  code: string
  language?: string  // Reserved for future syntax highlighting
}
```
Code block with line-number gutter. Border-radius: `16px`.

### AISidebar (`src/ui/primitives/AISidebar/AISidebar.tsx`)

```tsx
type AISidebarProps = ComponentPropsWithoutRef<"div"> & {
  title?: string                          // Default: "Flippy chats"
  userEmail?: string
  userAvatarSrc?: string
  chatItems?: AISidebarChatItem[]         // { id, title, isSelected? }[]
  onNewChat?: () => void
  onMenuToggle?: () => void
  onChatSelect?: (id: string) => void
  onSearch?: (query: string) => void
}
```

Fixed dimensions: `320px × 800px`. Override height for full-viewport use.

### ChatInput Composition (`src/ui/compositions/Chat/ChatInput.tsx`)

```tsx
type ChatInputProps = Omit<RACTextAreaProps, "onKeyDown"> & {
  onSubmit?: () => void        // Enter key or submit button
  onImageUpload?: () => void   // Image button (built-in)
  onCodeInsert?: () => void    // Code button (built-in)
  onVoiceInput?: () => void    // Mic button (built-in) ← wire to toggleListening
  isSubmitDisabled?: boolean
  placeholder?: string         // Default: "What would you like to know?"
}
```

Keyboard shortcuts: `Enter` → submit, `Shift+Enter` → new line.

### VoiceSettings Composition (`src/ui/compositions/Chat/VoiceSettings.tsx`)

```tsx
// No props — self-contained dialog button
<VoiceSettings />
```

Opens a `DialogButton` with `SliderField` (rate/pitch/volume) and `SelectField` (voice). Saves to `localStorage("voiceSettings")`.

---

## 8. Component Mapping Table

| ai-chatbot-vercel Element | SDS-AIR Equivalent | Notes |
|---|---|---|
| `<Card>` wrapper | Custom `<div>` with CSS tokens | No Card primitive in sds-air |
| `<CardHeader>` | Custom `<div>` with flex + border-bottom | Use `--sds-color-border-default-default` |
| `<CardContent>` (message list) | `<AIConversation>` | Add `overflow-y: auto` wrapper |
| Message bubble (user, **blue**) | `<AIConversationBlock><AIUserMessage>` | **Color change**: SDS-AIR uses gray `#F5F5F5`, not blue |
| Message bubble (assistant, gray) | `<AIChatResponse icon={...}>` | No background fill in SDS-AIR |
| `<CardFooter>` (input area) | Custom `<div>` with border-top | Wrap `<ChatInput>` |
| `<Input>` (single-line) | `<ChatInput>` (textarea) | ChatInput is multi-line; supports `Shift+Enter` |
| Send `<Button>` | Built into `<ChatInput>` | Wire via `onSubmit` prop |
| Mic toggle `<Button>` | Built into `<ChatInput onVoiceInput={...}>` | Wire `toggleListening` to `onVoiceInput` |
| TTS speaker `<Button>` | Custom `<IconButton>` per message | No native TTS button; add alongside `<AIChatResponse>` |
| `<VoiceSettings>` dialog | `<VoiceSettings />` (new composition) | Uses SDS-AIR `DialogButton` + `SliderField` + `SelectField` |
| Clear chat `<Button>` | `<Button variant="neutral">` | Calls `clearHistory()` from `useChatPersistence` |
| `isLoading` spinner | Animated `<AIChatResponse>` with CSS dots | See `.chat-loading-dot` keyframe animation |
| Error display | `<Notification variant="alert">` | From `error` returned by `useChat` |

---

## 9. API Layer

### Express Server (`server/chat-server.mjs`)

```js
import { openai } from "@ai-sdk/openai"
import { streamText } from "ai"

app.post("/api/chat", async (req, res) => {
  const { messages } = req.body
  const result = streamText({
    model: openai("gpt-4o"),
    messages,
    maxTokens: 2048,
  })
  result.pipeDataStreamToResponse(res)  // ← Vercel AI SDK data-stream format
})
```

### Environment Variables

| Variable | Required | Default | Description |
|---|---|---|---|
| `OPENAI_API_KEY` | ✅ | — | OpenAI API key (server-side only) |
| `PORT` | No | `3001` | Express server port |
| `ALLOWED_ORIGIN` | No | `http://localhost:8000` | CORS allowed origin |
| `VITE_CHAT_API_URL` | No | `/api/chat` | Full URL sent to `useChat({ api })` |

### CORS Configuration

The server allows requests only from `ALLOWED_ORIGIN`. For production, set this to your deployed frontend URL.

### Alternatives to Express

| Option | When to use |
|---|---|
| **Express** (current) | Standalone Node.js server, most flexible |
| **Vite plugin middleware** | If you want the API in the same process as Vite dev server |
| **Proxy to existing backend** | If you already have a backend — configure `vite.config.ts` proxy |

---

## 10. State Management

### `useChat` Configuration

```tsx
const { messages, append, isLoading, setMessages, error } = useChat({
  api: import.meta.env.VITE_CHAT_API_URL ?? "/api/chat",
})
```

### Why `append` instead of `handleSubmit`

`ChatInput.onSubmit` is `() => void` — it doesn't provide a `FormEvent`. Using `append` avoids the synthetic event bridge:

```tsx
// ✅ Clean approach with append
const handleSubmit = async () => {
  const text = inputValue.trim()
  if (!text || isLoading) return
  setInputValue("")
  await append({ role: "user", content: text })
}

// ❌ Original approach — requires form wrapper and synthetic event
const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault()
  handleSubmit(e)
}
```

### `useChatPersistence` Hook

```tsx
const { clearHistory } = useChatPersistence({ messages, setMessages })
```

- **On mount**: reads `localStorage("chatHistory")`, validates structure, calls `setMessages(parsed)`
- **On every update**: writes `messages` to `localStorage("chatHistory")`
- **`clearHistory()`**: removes from localStorage + calls `setMessages([])` — no page reload needed

### `useChatVoice` Hook

```tsx
const {
  isListening, isSpeaking,
  speechSupported, synthesisSupported,
  toggleListening, stopListening, speakText,
} = useChatVoice({
  onTranscript: (transcript) => setInputValue(transcript),
})
```

---

## 11. UI Layer

### ChatPage Layout Structure

```
.chat-page (flex row, 100vh)
├── .ai-sidebar (320px, flex column)
│   ├── .ai-sidebar-content
│   │   ├── .ai-sidebar-header (title + new chat button)
│   │   └── .ai-sidebar-history (chat list)
│   └── .ai-sidebar-footer (avatar + email)
└── .chat-main (flex 1, flex column)
    ├── .chat-header (title + VoiceSettings + Clear Chat)
    ├── .chat-messages (flex 1, overflow-y: auto)
    │   └── AIConversation
    │       ├── AIConversationBlock > AIUserMessage (per user message)
    │       ├── AIChatResponse (per assistant message)
    │       ├── AICodeBlock (when response contains fenced code)
    │       └── AIChatResponse (loading dots, while isLoading)
    └── .chat-footer (ChatInput + mic status + error Notification)
```

### Before/After JSX

**Before (shadcn/ui):**
```tsx
<Card>
  <CardHeader>
    <CardTitle>AI Chatbot</CardTitle>
    <VoiceSettings />
    <Button onClick={clearHistory}>Clear Chat</Button>
  </CardHeader>
  <CardContent>
    {messages.map(message => (
      <div className={message.role === "user" ? "bg-blue-500" : "bg-gray-200"}>
        {message.content}
      </div>
    ))}
  </CardContent>
  <CardFooter>
    <form onSubmit={onSubmit}>
      <Input value={input} onChange={handleInputChange} />
      <Button type="submit">Send</Button>
    </form>
  </CardFooter>
</Card>
```

**After (SDS-AIR):**
```tsx
<div className="chat-main">
  <header className="chat-header">
    <h1>AI Chat with Voice</h1>
    <VoiceSettings />
    <Button variant="neutral" onPress={handleClearChat}>Clear Chat</Button>
  </header>

  <div className="chat-messages">
    <AIConversation>
      {messages.map(message =>
        message.role === "user" ? (
          <AIConversationBlock key={message.id}>
            <AIUserMessage>{message.content}</AIUserMessage>
          </AIConversationBlock>
        ) : (
          <AIChatResponse key={message.id}>{message.content}</AIChatResponse>
        )
      )}
    </AIConversation>
  </div>

  <footer className="chat-footer">
    <ChatInput
      value={inputValue}
      onChange={e => setInputValue(e.target.value)}
      onSubmit={handleSubmit}
      onVoiceInput={toggleListening}
      isSubmitDisabled={isLoading || !inputValue.trim()}
    />
  </footer>
</div>
```

---

## 12. Voice Integration

### Mic Input

The `ChatInput` component has a built-in mic `IconButton`. Wire it to `useChatVoice`:

```tsx
<ChatInput
  value={inputValue}
  onChange={e => setInputValue(e.target.value)}
  onVoiceInput={speechSupported ? toggleListening : undefined}
/>
```

The `onTranscript` callback in `useChatVoice` updates `inputValue` in real time as the user speaks.

### TTS (Text-to-Speech)

No native TTS button in SDS-AIR components. Add an `IconButton` alongside each `AIChatResponse`:

```tsx
<div style={{ position: "relative" }}>
  <AIChatResponse>{message.content}</AIChatResponse>
  {synthesisSupported && (
    <IconButton
      aria-label={isSpeaking ? "Stop speaking" : "Speak message"}
      variant="subtle"
      size="small"
      onPress={() => speakText(message.content)}
      style={{ position: "absolute", right: 0, top: 0 }}
    >
      {isSpeaking ? <IconVolumeX size="16" /> : <IconVolume2 size="16" />}
    </IconButton>
  )}
</div>
```

### VoiceSettings Dialog

```tsx
// Renders a settings icon button that opens a dialog
<VoiceSettings />
```

Internally uses:
- `DialogButton` (icon trigger + modal)
- `SelectField` + `SelectItem` (voice selection)
- `SliderField` (rate, pitch, volume)
- `Button` (Save & Test)

---

## 13. Streaming & Loading States

### How `useChat` Handles Streaming

`useChat` automatically appends the assistant message and updates `content` token-by-token as the stream arrives. No manual streaming logic needed.

### Loading Indicator

While `isLoading` is `true`, render an animated `AIChatResponse`:

```tsx
{isLoading && (
  <AIChatResponse>
    <span className="chat-loading-dots" aria-label="Loading">
      <span className="chat-loading-dot" />
      <span className="chat-loading-dot" />
      <span className="chat-loading-dot" />
    </span>
  </AIChatResponse>
)}
```

CSS keyframe animation defined in `chatpage.css`:
```css
@keyframes chat-dot-pulse {
  0%, 80%, 100% { opacity: 0.3; transform: scale(0.8); }
  40%           { opacity: 1;   transform: scale(1); }
}
```

### Disabling Input During Streaming

```tsx
<ChatInput
  isSubmitDisabled={isLoading || !inputValue.trim()}
/>
```

---

## 14. Error Handling

`useChat` returns an `error` value when the API call fails:

```tsx
const { error } = useChat({ api: "..." })

{error && (
  <Notification variant="alert" isDismissible>
    <Text elementType="p" lineHeight="body">
      {error.message ?? "An error occurred. Please try again."}
    </Text>
  </Notification>
)}
```

Common errors:
- `401 Unauthorized` — invalid or missing `OPENAI_API_KEY`
- `CORS error` — `ALLOWED_ORIGIN` in `.env` doesn't match the Vite dev server URL
- `ECONNREFUSED` — chat server not running

---

## 15. localStorage Persistence

### Keys

| Key | Type | Written | Read |
|---|---|---|---|
| `"chatHistory"` | `Message[]` | Every `messages` update | On mount |
| `"voiceSettings"` | `{ voice, rate, pitch, volume }` | "Save & Test" click | Every `speakText()` call |

### No SSR Hydration Guard Needed

The original Next.js code used a `hasMounted` guard to prevent SSR/client mismatch:

```ts
// Original — needed in Next.js
const [hasMounted, setHasMounted] = useState(false)
useEffect(() => { setHasMounted(true) }, [])
if (!hasMounted) return null
```

**In Vite SPA this is not needed** — there is no server-side rendering, so `localStorage` is always available on first render.

### Loading History on Mount

```ts
// useChatPersistence.ts
useEffect(() => {
  const saved = localStorage.getItem("chatHistory")
  if (!saved) return
  const parsed = JSON.parse(saved)
  if (Array.isArray(parsed) && parsed.length > 0) {
    setMessages(parsed)  // ← restores useChat state directly
  }
}, [])  // Run only on mount
```

---

## 16. Architectural Differences

### Framework: Next.js App Router vs Vite SPA

| Concern | Next.js (ai-chatbot-vercel) | Vite SPA (sds-air) |
|---|---|---|
| API routes | `app/api/chat/route.ts` (built-in) | Separate Express server |
| SSR | Yes — requires `hasMounted` guard | No — simplifies localStorage access |
| `maxDuration` | Vercel function timeout | Not applicable |
| Routing | File-system based | Manual (React Router or similar) |
| Build output | Server + client bundles | Client-only bundle |

### Component Library: shadcn/ui vs SDS-AIR

| Concern | shadcn/ui | SDS-AIR |
|---|---|---|
| Base | Radix UI primitives | React Aria Components |
| Styling | Tailwind CSS classes | CSS custom properties |
| Accessibility | Manual ARIA attributes | Built-in via React Aria |
| Theming | `tailwind.config.ts` | `theme.css` CSS variables |
| User message color | Blue (`bg-blue-500`) | Gray (`#F5F5F5`) |

### State Reset

```ts
// Original — page reload workaround
window.location.reload()

// Fixed — proper SPA reset
setMessages([])  // from useChat
localStorage.removeItem("chatHistory")
```

### Theming

```css
/* shadcn/ui — Tailwind classes */
<div className="bg-blue-500 text-white rounded-lg p-3">

/* SDS-AIR — CSS custom properties */
.ai-user-message {
  background-color: var(--sds-color-background-default-secondary);
  border: var(--sds-size-stroke-border) solid var(--sds-color-border-default-default);
  border-radius: var(--sds-size-radius-200);
}
```

---

## 17. Potential Conflicts & Gotchas

### 1. React Version Mismatch

- `ai-chatbot-vercel` uses **React 19**
- `sds-air` uses **React 18**

The `@ai-sdk/react` package supports both. No changes needed, but be aware that React 19 features (e.g., `use()` hook, Actions) are not available in sds-air.

### 2. `useChat` API URL

`useChat` defaults to `POST /api/chat`. In Vite, this would hit the Vite dev server (which has no `/api/chat` route). Always configure the `api` option:

```tsx
useChat({
  api: import.meta.env.VITE_CHAT_API_URL ?? "/api/chat",
})
```

### 3. Message `id` Field on localStorage Load

Messages loaded from localStorage have their original `id` values. `useChat` generates new IDs for new messages. This is fine — IDs are used as React `key` props only.

### 4. `any` Type Casts in Speech Recognition

The Web Speech API event handlers require `any` casts because TypeScript's DOM lib doesn't fully type `SpeechRecognitionEvent.results`:

```ts
// useChatVoice.ts
recognition.onresult = (event: any) => {
  const transcript = Array.from(event.results as any[])
    .map((result: any) => result[0].transcript as string)
    .join("")
}
```

The `src/types/speech.d.ts` file provides better types, but the `any` casts remain for the event handler to avoid strict-mode errors.

### 5. CSS Conflicts

SDS-AIR uses CSS custom properties (`--sds-*`). If you import global CSS from another library, ensure it doesn't redefine these variables. The SDS-AIR reset (`reset.css`) is already applied via `src/index.css`.

### 6. `maxDuration` Not Applicable

The `export const maxDuration = 30` in the Next.js route is a Vercel-specific serverless function timeout. In Express, use `AbortSignal` or `setTimeout` if you need a hard timeout:

```js
const controller = new AbortController()
setTimeout(() => controller.abort(), 30_000)

const result = streamText({
  model: openai("gpt-4o"),
  messages,
  abortSignal: controller.signal,
})
```

### 7. CORS in Production

The Express server allows only `ALLOWED_ORIGIN`. For production deployment:

```bash
# .env (production)
ALLOWED_ORIGIN=https://your-app.