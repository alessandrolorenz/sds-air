import clsx from "clsx";
import { IconMenu, IconPlusCircle } from "icons";
import {
  Avatar,
  IconButton,
  Search,
  Text,
  TextSmallStrong,
  TextStrong,
} from "primitives";
import { ComponentPropsWithoutRef } from "react";
import "./aisidebar.css";

/** Represents a single chat history item in the sidebar */
export type AISidebarChatItem = {
  /** Unique identifier for the chat */
  id: string;
  /** Display title of the chat */
  title: string;
  /** Whether this chat is currently selected/active */
  isSelected?: boolean;
};

export type AISidebarProps = ComponentPropsWithoutRef<"div"> & {
  /** Title displayed in the sidebar header. Defaults to "Flippy chats" */
  title?: string;
  /** User email address displayed in the footer */
  userEmail?: string;
  /** URL of the user's avatar image */
  userAvatarSrc?: string;
  /** List of chat history items to display */
  chatItems?: AISidebarChatItem[];
  /** Called when the "New chat" (plus circle) button is pressed */
  onNewChat?: () => void;
  /** Called when the menu toggle (hamburger) button is pressed */
  onMenuToggle?: () => void;
  /** Called when a chat history item is selected */
  onChatSelect?: (id: string) => void;
  /** Called when the search input value changes */
  onSearch?: (query: string) => void;
};

/**
 * AISidebar is a navigation sidebar for AI chat applications.
 *
 * It displays a header with a title and action buttons, a search input,
 * a list of chat history items, and a user profile footer.
 *
 * @example
 * ```tsx
 * <AISidebar
 *   title="My chats"
 *   userEmail="user@example.com"
 *   chatItems={[
 *     { id: "1", title: "Analog Clock React app", isSelected: true },
 *     { id: "2", title: "Simple Design System" },
 *   ]}
 *   onNewChat={() => console.log("New chat")}
 *   onChatSelect={(id) => console.log("Selected:", id)}
 * />
 * ```
 */
export function AISidebar({
  className,
  title = "Flippy chats",
  userEmail,
  userAvatarSrc,
  chatItems = [],
  onNewChat,
  onMenuToggle,
  onChatSelect,
  onSearch,
  ...props
}: AISidebarProps) {
  return (
    <div className={clsx("ai-sidebar", className)} {...props}>
      {/* Top content block */}
      <div className="ai-sidebar-content">
        {/* Header: menu toggle | title | new chat */}
        <div className="ai-sidebar-header">
          <IconButton
            aria-label="Toggle menu"
            variant="subtle"
            size="medium"
            onPress={onMenuToggle}
          >
            <IconMenu size="24"/>
          </IconButton>
          <TextStrong className="ai-sidebar-title" elementType="span">
            {title}
          </TextStrong>
          <IconButton
            aria-label="New chat"
            variant="subtle"
            size="medium"
            onPress={onNewChat}
          >
            <IconPlusCircle />
          </IconButton>
        </div>

        {/* Search input */}
        <Search
          className="ai-sidebar-search"
          placeholder="Search"
          aria-label="Search chats"
          onSearch={onSearch}
        />

        {/* Chat history */}
        <div className="ai-sidebar-history">
          <div className="ai-sidebar-history-label">
            <TextSmallStrong elementType="span">Chats</TextSmallStrong>
          </div>
          <div className="ai-sidebar-history-list">
            {chatItems.map((item) => (
              <button
                key={item.id}
                type="button"
                className={clsx(
                  "ai-sidebar-chat-item",
                  item.isSelected && "ai-sidebar-chat-item--selected",
                )}
                onClick={() => onChatSelect?.(item.id)}
                aria-current={item.isSelected ? "true" : undefined}
              >
                <Text elementType="span" lineHeight="body">
                  {item.title}
                </Text>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Footer: user avatar + email */}
      <div className="ai-sidebar-footer">
        <Avatar
          src={userAvatarSrc ?? null}
          size="small"
          alt={userEmail ?? ""}
          className="ai-sidebar-footer-avatar"
        />
        <Text elementType="span" lineHeight="body">
          {userEmail}
        </Text>
      </div>
    </div>
  );
}