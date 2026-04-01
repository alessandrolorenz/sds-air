/**
 * Chat API Server — Express + Vercel AI SDK
 *
 * Provides a streaming chat endpoint compatible with useChat() from @ai-sdk/react.
 *
 * Usage:
 *   npm run server:chat        # production
 *   npm run server:chat:dev    # development (auto-restart on file changes)
 *
 * Environment variables (set in sds-air/.env):
 *   OPENAI_API_KEY   — required
 *   PORT             — optional, defaults to 3001
 *   ALLOWED_ORIGIN   — optional, defaults to http://localhost:8000
 */

import express from "express";
import cors from "cors";
import { openai } from "@ai-sdk/openai";
import { streamText } from "ai";

const app = express();
const PORT = process.env.PORT ?? 3001;
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN ?? "http://localhost:8000";

// ── Middleware ──────────────────────────────────────────────────────────────

app.use(
  cors({
    origin: ALLOWED_ORIGIN,
    methods: ["POST", "OPTIONS"],
    allowedHeaders: ["Content-Type"],
  }),
);

app.use(express.json());

// ── Health check ────────────────────────────────────────────────────────────

app.get("/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// ── POST /api/chat ──────────────────────────────────────────────────────────
//
// Accepts:  { messages: Array<{ role: "user"|"assistant"|"system", content: string }> }
// Returns:  Vercel AI SDK data-stream format (consumed by useChat on the client)

app.post("/api/chat", async (req, res) => {
  try {
    const { messages } = req.body;

    if (!Array.isArray(messages)) {
      return res.status(400).json({ error: "messages must be an array" });
    }

    const result = streamText({
      model: openai("gpt-4o"),
      messages,
      // Mirror the 30-second budget from the original Next.js route.
      // In Express there is no built-in timeout enforcement, but this
      // documents the intent. Add a real timeout via AbortSignal if needed.
      maxTokens: 2048,
    });

    // Pipe the Vercel AI SDK data stream directly to the Express response.
    // This produces the same wire format that useChat() expects.
    result.pipeDataStreamToResponse(res);
  } catch (error) {
    console.error("[chat-server] Error:", error);
    if (!res.headersSent) {
      res.status(500).json({ error: "Internal server error" });
    }
  }
});

// ── Start ───────────────────────────────────────────────────────────────────

const server = app.listen(PORT, () => {
  console.log(`✅ Chat server running on http://localhost:${PORT}`);
  console.log(`   POST http://localhost:${PORT}/api/chat`);
  console.log(`   CORS allowed origin: ${ALLOWED_ORIGIN}`);
});

server.on("error", (err) => {
  if (err.code === "EADDRINUSE") {
    console.error(
      `\n❌ Port ${PORT} is already in use.\n` +
        `   Either:\n` +
        `   1. Kill the existing process:  npx kill-port ${PORT}\n` +
        `   2. Change the port in .env:    PORT=3002\n`,
    );
  } else {
    console.error("Server error:", err);
  }
  process.exit(1);
});