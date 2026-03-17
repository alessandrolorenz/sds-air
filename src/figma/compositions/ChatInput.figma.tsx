import { figma } from "@figma/code-connect";
import { ChatInput } from "compositions";

figma.connect(ChatInput, "<FIGMA_CHAT_INPUT>", {
  example: () => (
    <ChatInput
      value=""
      onChange={() => {}}
      onSubmit={() => {}}
      onImageUpload={() => {}}
      onCodeInsert={() => {}}
      onVoiceInput={() => {}}
    />
  ),
});