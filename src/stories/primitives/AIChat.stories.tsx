import type { Meta, StoryObj } from "@storybook/react";
import {
  AICodeBlock,
  AIConversation,
  AIConversationBlock,
  AIChatResponse,
  AIUserMessage,
} from "primitives";

// ── Figma logo SVG (inline, used as the AI assistant icon) ─────────────────
// Simplified representation of the Figma logo used in the Figma design.
function FigmaLogo() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Figma"
      role="img"
    >
      {/* Top-left: red */}
      <path
        d="M5 2H10V7H5C3.34 7 2 5.66 2 4C2 2.34 3.34 2 5 2Z"
        fill="#F24E1E"
      />
      {/* Top-right: orange */}
      <path
        d="M10 2H15C16.66 2 18 3.34 18 5C18 6.66 16.66 8 15 8H10V2Z"
        fill="#FF7262"
      />
      {/* Middle-left: purple */}
      <path
        d="M5 8H10V13H5C3.34 13 2 11.66 2 10C2 8.34 3.34 8 5 8Z"
        fill="#A259FF"
      />
      {/* Bottom-left: green */}
      <path
        d="M5 13H10V18C10 18 8.66 18 7.5 18C5.57 18 4 16.43 4 14.5C4 13.67 4.34 13 5 13Z"
        fill="#0ACF83"
      />
      {/* Right circle: blue */}
      <circle cx="15" cy="10" r="3" fill="#1ABCFE" />
    </svg>
  );
}

// ── Sample code for the code block story ──────────────────────────────────
const analogClockCode = `import React, { useState, useEffect } from "react";
import { defineProperties } from "figma:react";

export default function AnalogClock({ 
  updateInterval = 1000,
  secondHandColor = "red", 
  minuteHandColor = "black", 
  hourHandColor = "black", 
}) {
  const [time, setTime] = useState({ hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const updateClock = () => {
      // Get London's local time using en-GB format
      const londonTimeString = new Date().toLocaleTimeString("en-GB", {
        timeZone: "Europe/London",
        hour12: false
      });
      const [hoursStr, minutesStr, secondsStr] = londonTimeString.split(":");
      setTime({
        hours: parseInt(hoursStr, 10),
        minutes: parseInt(minutesStr, 10),
        seconds: parseInt(secondsStr, 10)
      });
    };

    updateClock();
    const timerId = setInterval(updateClock, updateInterval);
    return () => clearInterval(timerId);
  }, [updateInterval]);`;

// ── Meta ───────────────────────────────────────────────────────────────────

const meta: Meta = {
  title: "SDS Primitives/AIChat",
  parameters: { layout: "centered" },
};
export default meta;

// ── Stories ────────────────────────────────────────────────────────────────

/**
 * Full conversation matching the Figma design exactly:
 * user message → AI response → code block
 */
export const StoryAIConversation: StoryObj = {
  name: "AI Conversation",
  render: () => (
    <AIConversation>
      <AIConversationBlock>
        <AIUserMessage>
          Hey Flippy! Write me a script for building an Analag Clock.
        </AIUserMessage>
      </AIConversationBlock>

      <AIChatResponse icon={<FigmaLogo />}>
        Sure. Here is a Typescript code block for your Analog Clock project. It
        is built using React, and uses the local time for London, England as
        standard. Let me know if you would like to make any refinements to the
        code.
      </AIChatResponse>

      <AICodeBlock code={analogClockCode} language="typescript" />
    </AIConversation>
  ),
};

/** User message bubble in isolation */
export const StoryAIUserMessage: StoryObj = {
  name: "AI User Message",
  render: () => (
    <AIConversationBlock>
      <AIUserMessage>
        Hey Flippy! Write me a script for building an Analog Clock.
      </AIUserMessage>
    </AIConversationBlock>
  ),
};

/** AI response in isolation — with icon */
export const StoryAIChatResponseWithIcon: StoryObj = {
  name: "AI Chat Response — With Icon",
  render: () => (
    <AIChatResponse icon={<FigmaLogo />}>
      Sure. Here is a Typescript code block for your Analog Clock project. It is
      built using React, and uses the local time for London, England as standard.
      Let me know if you would like to make any refinements to the code.
    </AIChatResponse>
  ),
};

/** AI response in isolation — without icon */
export const StoryAIChatResponseNoIcon: StoryObj = {
  name: "AI Chat Response — No Icon",
  render: () => (
    <AIChatResponse>
      Sure. Here is a Typescript code block for your Analog Clock project. It is
      built using React, and uses the local time for London, England as standard.
    </AIChatResponse>
  ),
};

/** Code block in isolation */
export const StoryAICodeBlock: StoryObj = {
  name: "AI Code Block",
  render: () => (
    <div style={{ width: 804 }}>
      <AICodeBlock code={analogClockCode} language="typescript" />
    </div>
  ),
};

/** Short code snippet */
export const StoryAICodeBlockShort: StoryObj = {
  name: "AI Code Block — Short",
  render: () => (
    <div style={{ width: 600 }}>
      <AICodeBlock
        code={`const greeting = "Hello, world!";\nconsole.log(greeting);`}
        language="typescript"
      />
    </div>
  ),
};

/** Multiple user messages in one block */
export const StoryAIConversationMultipleUserMessages: StoryObj = {
  name: "AI Conversation — Multiple User Messages",
  render: () => (
    <AIConversation>
      <AIConversationBlock>
        <AIUserMessage>
          Hey Flippy! Write me a script for building an Analog Clock.
        </AIUserMessage>
        <AIUserMessage>
          Make it use London time, please.
        </AIUserMessage>
      </AIConversationBlock>

      <AIChatResponse icon={<FigmaLogo />}>
        Sure! Here is a Typescript code block for your Analog Clock project
        using London time.
      </AIChatResponse>

      <AICodeBlock
        code={`const londonTime = new Date().toLocaleTimeString("en-GB", {\n  timeZone: "Europe/London",\n  hour12: false\n});\nconsole.log(londonTime);`}
        language="typescript"
      />
    </AIConversation>
  ),
};