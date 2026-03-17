import { figma } from "@figma/code-connect";
import { ChatInput } from "compositions";

// Default variant - empty/placeholder state
figma.connect(ChatInput, "<FIGMA_CHAT_INPUT>", {
  variant: { State: "Default" },
  example: () => (
    <ChatInput
      value=""
      placeholder="What would you like to know?"
      onChange={() => {}}
      onSubmit={() => {}}
      onImageUpload={() => {}}
      onCodeInsert={() => {}}
      onVoiceInput={() => {}}
    />
  ),
});

// Active variant - focused/typing state
figma.connect(ChatInput, "<FIGMA_CHAT_INPUT>", {
  variant: { State: "Active" },
  example: () => (
    <ChatInput
      value="User is typing..."
      placeholder="What would you like to know?"
      onChange={() => {}}
      onSubmit={() => {}}
      onImageUpload={() => {}}
      onCodeInsert={() => {}}
      onVoiceInput={() => {}}
      autoFocus
    />
  ),
});