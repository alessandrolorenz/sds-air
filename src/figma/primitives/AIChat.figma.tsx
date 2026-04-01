import figma from "@figma/code-connect";
import {
  AICodeBlock,
  AIConversation,
  AIConversationBlock,
  AIChatResponse,
  AIUserMessage,
} from "primitives";

// ── AI → Conversation ──────────────────────────────────────────────────────

figma.connect(AIConversation, "<FIGMA_AI_CONVERSATION>", {
  example: () => (
    <AIConversation>
      <AIConversationBlock>
        <AIUserMessage>
          Hey Flippy! Write me a script for building an Analog Clock.
        </AIUserMessage>
      </AIConversationBlock>

      <AIChatResponse>
        Sure. Here is a Typescript code block for your Analog Clock project. It
        is built using React, and uses the local time for London, England as
        standard. Let me know if you would like to make any refinements.
      </AIChatResponse>

      <AICodeBlock
        code={`import React, { useState, useEffect } from "react";\n\nexport default function AnalogClock() {\n  // ...\n}`}
        language="typescript"
      />
    </AIConversation>
  ),
});

// ── AI Chat → User message ─────────────────────────────────────────────────

figma.connect(AIUserMessage, "<FIGMA_AI_USER_MESSAGE>", {
  props: {
    children: figma.textContent("Hey Flippy! Write me a script for building an Analag Clock."),
  },
  example: ({ children }) => (
    <AIConversationBlock>
      <AIUserMessage>{children}</AIUserMessage>
    </AIConversationBlock>
  ),
});

// ── AI Chat → Chat Response ────────────────────────────────────────────────

figma.connect(AIChatResponse, "<FIGMA_AI_CHAT_RESPONSE>", {
  props: {
    children: figma.textContent("Sure. Here is a Typescript code block for your Analog Clock project. It is built using React, and uses the local time for London, England as standard. Let me know if you would like to make any refinements to the code."),
  },
  example: ({ children }) => (
    <AIChatResponse>{children}</AIChatResponse>
  ),
});

// ── AI Chat → Code Block ───────────────────────────────────────────────────

figma.connect(AICodeBlock, "<FIGMA_AI_CODE_BLOCK>", {
  props: {
    code: figma.string("Code"),
  },
  example: ({ code }) => (
    <AICodeBlock code={code} language="typescript" />
  ),
});