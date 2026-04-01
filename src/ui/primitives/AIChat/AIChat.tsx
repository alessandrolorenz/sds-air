import clsx from "clsx";
import { Text, TextCode } from "primitives";
import { ComponentPropsWithoutRef, ReactNode } from "react";
import "./aichat.css";

// ── AIUserMessage ──────────────────────────────────────────────────────────

export type AIUserMessageProps = ComponentPropsWithoutRef<"div"> & {
  /** The message text or content */
  children: ReactNode;
};

/**
 * AIUserMessage renders a right-aligned user message bubble.
 *
 * Background: `--sds-color-background-default-secondary` (#F5F5F5)
 * Border: 1px `--sds-color-border-default-default` (#D9D9D9)
 * Border-radius: `--sds-size-radius-200` (8px)
 *
 * @example
 * ```tsx
 * <AIUserMessage>Hey Flippy! Write me a script for building an Analog Clock.</AIUserMessage>
 * ```
 */
export function AIUserMessage({
  className,
  children,
  ...props
}: AIUserMessageProps) {
  return (
    <div className={clsx("ai-user-message", className)} {...props}>
      <Text elementType="p" lineHeight="body">
        {children}
      </Text>
    </div>
  );
}

// ── AIChatResponse ─────────────────────────────────────────────────────────

export type AIChatResponseProps = ComponentPropsWithoutRef<"div"> & {
  /**
   * Icon displayed to the left of the response text.
   * Typically the AI assistant's logo (20×20).
   */
  icon?: ReactNode;
  /** The response text or content */
  children: ReactNode;
};

/**
 * AIChatResponse renders an AI assistant response with an optional icon.
 *
 * Row layout: icon slot (20×20) + body text.
 * No background — sits directly on the conversation surface.
 *
 * @example
 * ```tsx
 * <AIChatResponse icon={<img src={aiLogo} alt="AI" />}>
 *   Sure. Here is a Typescript code block for your Analog Clock project.
 * </AIChatResponse>
 * ```
 */
export function AIChatResponse({
  className,
  icon,
  children,
  ...props
}: AIChatResponseProps) {
  return (
    <div className={clsx("ai-chat-response", className)} {...props}>
      {icon && (
        <div className="ai-chat-response-icon" aria-hidden="true">
          {icon}
        </div>
      )}
      <Text elementType="p" lineHeight="body">
        {children}
      </Text>
    </div>
  );
}

// ── AICodeBlock ────────────────────────────────────────────────────────────

export type AICodeBlockProps = ComponentPropsWithoutRef<"div"> & {
  /** The raw code string to display */
  code: string;
  /**
   * Optional language label (e.g. "typescript").
   * Reserved for future syntax-highlighting integration.
   */
  language?: string;
};

/**
 * AICodeBlock renders a code block with a line-number gutter.
 *
 * Row layout:
 * - Left column: right-aligned line numbers in `--sds-color-text-default-tertiary`
 * - Right column: monospace code in `--sds-color-text-default-tertiary`
 *
 * Border: 1px `--sds-color-border-default-default`, border-radius: `--sds-size-radius-400` (16px)
 *
 * @example
 * ```tsx
 * <AICodeBlock code={`const x = 1;\nconsole.log(x);`} language="typescript" />
 * ```
 */
export function AICodeBlock({
  className,
  code,
  language: _language,
  ...props
}: AICodeBlockProps) {
  const lines = code.split("\n");
  const lineNumbers = lines.map((_, i) => i + 1).join("\n");

  return (
    <div
      className={clsx("ai-code-block", className)}
      role="region"
      aria-label="Code block"
      {...props}
    >
      {/* Line number gutter */}
      <div className="ai-code-block-gutter" aria-hidden="true">
        <TextCode elementType="pre" className="ai-code-block-line-numbers">
          {lineNumbers}
        </TextCode>
      </div>

      {/* Code content */}
      <div className="ai-code-block-content">
        <TextCode elementType="pre" className="ai-code-block-code">
          {code}
        </TextCode>
      </div>
    </div>
  );
}

// ── AIConversationBlock ────────────────────────────────────────────────────

export type AIConversationBlockProps = ComponentPropsWithoutRef<"div"> & {
  /**
   * One or more AIUserMessage components.
   * The block right-aligns its children to represent the user's side.
   */
  children: ReactNode;
};

/**
 * AIConversationBlock groups user messages and right-aligns them.
 *
 * Wrap one or more `AIUserMessage` components inside this block.
 * The block uses `align-items: flex-end` so messages stack on the right.
 *
 * @example
 * ```tsx
 * <AIConversationBlock>
 *   <AIUserMessage>Hey Flippy!</AIUserMessage>
 * </AIConversationBlock>
 * ```
 */
export function AIConversationBlock({
  className,
  children,
  ...props
}: AIConversationBlockProps) {
  return (
    <div className={clsx("ai-conversation-block", className)} {...props}>
      {children}
    </div>
  );
}

// ── AIConversation ─────────────────────────────────────────────────────────

export type AIConversationProps = ComponentPropsWithoutRef<"div"> & {
  /**
   * Conversation content. Compose with:
   * - `AIConversationBlock` → wraps user messages (right-aligned)
   * - `AIChatResponse` → AI assistant response
   * - `AICodeBlock` → code snippet response
   */
  children: ReactNode;
};

/**
 * AIConversation is the root container for an AI chat conversation thread.
 *
 * It provides a vertical column layout with 24px gaps between message groups.
 * Compose it with `AIConversationBlock`, `AIChatResponse`, and `AICodeBlock`.
 *
 * Figma: AI → Conversation (node 4317:10976)
 *
 * @example
 * ```tsx
 * <AIConversation>
 *   <AIConversationBlock>
 *     <AIUserMessage>
 *       Hey Flippy! Write me a script for building an Analog Clock.
 *     </AIUserMessage>
 *   </AIConversationBlock>
 *
 *   <AIChatResponse icon={<img src={aiLogo} alt="AI" width={20} height={20} />}>
 *     Sure. Here is a Typescript code block for your Analog Clock project.
 *     It is built using React, and uses the local time for London, England
 *     as standard. Let me know if you would like to make any refinements.
 *   </AIChatResponse>
 *
 *   <AICodeBlock code={analogClockCode} language="typescript" />
 * </AIConversation>
 * ```
 */
export function AIConversation({
  className,
  children,
  ...props
}: AIConversationProps) {
  return (
    <div className={clsx("ai-conversation", className)} {...props}>
      {children}
    </div>
  );
}