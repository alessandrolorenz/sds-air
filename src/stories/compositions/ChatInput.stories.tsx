import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { ChatInput } from "../../ui/compositions/Chat";

const meta: Meta<typeof ChatInput> = {
  title: "Compositions/ChatInput",
  component: ChatInput,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
  },
};

export default meta;
type Story = StoryObj<typeof ChatInput>;

// Controlled component wrapper for interactive stories
function ControlledChatInput(props: React.ComponentProps<typeof ChatInput>) {
  const [value, setValue] = useState("");

  return (
    <ChatInput
      {...props}
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onSubmit={() => {
        console.log("Submitted:", value);
        setValue("");
      }}
    />
  );
}

export const Default: Story = {
  render: () => <ControlledChatInput />,
};

export const WithContent: Story = {
  render: () => {
    const [value, setValue] = useState("This is a sample message");
    return (
      <ChatInput
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onSubmit={() => {
          console.log("Submitted:", value);
          setValue("");
        }}
      />
    );
  },
};

export const MultiLine: Story = {
  render: () => {
    const [value, setValue] = useState(
      "This is a longer message\nthat spans multiple lines\nto demonstrate auto-expansion",
    );
    return (
      <ChatInput
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onSubmit={() => {
          console.log("Submitted:", value);
          setValue("");
        }}
      />
    );
  },
};

export const WithCallbacks: Story = {
  render: () => (
    <ControlledChatInput
      onImageUpload={() => console.log("Image upload clicked")}
      onCodeInsert={() => console.log("Code insert clicked")}
      onVoiceInput={() => console.log("Voice input clicked")}
      onSubmit={() => console.log("Submit clicked")}
    />
  ),
};

export const CustomPlaceholder: Story = {
  render: () => (
    <ControlledChatInput placeholder="Ask me anything about your project..." />
  ),
};