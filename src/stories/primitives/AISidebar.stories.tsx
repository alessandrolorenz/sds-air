import type { Meta, StoryObj } from "@storybook/react";
import { placeholder } from "images";
import { AISidebar } from "primitives";

const meta: Meta<typeof AISidebar> = {
  component: AISidebar,
  title: "SDS Primitives/AISidebar",
  parameters: { layout: "centered" },
};
export default meta;

const defaultChatItems = [
  { id: "1", title: "Analog Clock React app", isSelected: true },
  { id: "2", title: "Simple Design System" },
  { id: "3", title: "Figma variable planning" },
  { id: "4", title: "OKCLH token algorithm" },
  { id: "5", title: "Component naming advice" },
];

/** Default state matching the Figma design exactly */
export const StoryAISidebar: StoryObj<typeof AISidebar> = {
  name: "AI Sidebar",
  args: {
    title: "Flippy chats",
    userEmail: "flippy@figma.com",
    userAvatarSrc: placeholder,
    chatItems: defaultChatItems,
  },
  render: (args) => <AISidebar {...args} />,
};

/** Empty state — no chat history yet */
export const StoryAISidebarEmpty: StoryObj<typeof AISidebar> = {
  name: "AI Sidebar — Empty",
  args: {
    title: "Flippy chats",
    userEmail: "flippy@figma.com",
    userAvatarSrc: placeholder,
    chatItems: [],
  },
  render: (args) => <AISidebar {...args} />,
};

/** No avatar — initials fallback */
export const StoryAISidebarNoAvatar: StoryObj<typeof AISidebar> = {
  name: "AI Sidebar — No Avatar",
  args: {
    title: "My chats",
    userEmail: "user@example.com",
    chatItems: defaultChatItems,
  },
  render: (args) => <AISidebar {...args} />,
};

/** Many chat items to demonstrate scrolling */
export const StoryAISidebarManyChats: StoryObj<typeof AISidebar> = {
  name: "AI Sidebar — Many Chats",
  args: {
    title: "Flippy chats",
    userEmail: "flippy@figma.com",
    userAvatarSrc: placeholder,
    chatItems: [
      { id: "1", title: "Analog Clock React app", isSelected: true },
      { id: "2", title: "Simple Design System" },
      { id: "3", title: "Figma variable planning" },
      { id: "4", title: "OKCLH token algorithm" },
      { id: "5", title: "Component naming advice" },
      { id: "6", title: "React performance tips" },
      { id: "7", title: "CSS Grid vs Flexbox" },
      { id: "8", title: "TypeScript generics deep dive" },
      { id: "9", title: "Accessibility best practices" },
      { id: "10", title: "Design token architecture" },
    ],
  },
  render: (args) => <AISidebar {...args} />,
};