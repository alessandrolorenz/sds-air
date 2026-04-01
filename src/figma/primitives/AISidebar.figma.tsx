import figma from "@figma/code-connect";
import { placeholder } from "images";
import { AISidebar } from "primitives";

figma.connect(AISidebar, "<FIGMA_AI_SIDEBAR>", {
  props: {
    title: figma.textContent("Flippy chats"),
    userEmail: figma.textContent("flippy@figma.com"),
  },
  example: ({ title, userEmail }) => (
    <AISidebar
      title={title}
      userEmail={userEmail}
      userAvatarSrc={placeholder}
      chatItems={[
        { id: "1", title: "Analog Clock React app", isSelected: true },
        { id: "2", title: "Simple Design System" },
        { id: "3", title: "Figma variable planning" },
        { id: "4", title: "OKCLH token algorithm" },
        { id: "5", title: "Component naming advice" },
      ]}
      onNewChat={() => {}}
      onMenuToggle={() => {}}
      onChatSelect={() => {}}
    />
  ),
});