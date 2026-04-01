import clsx from "clsx";
import { IconMenu, IconPlusCircle, IconX } from "icons";
import {
  Avatar,
  IconButton,
  Search,
  Text,
  TextSmallStrong,
  TextStrong,
} from "primitives";
import { ComponentPropsWithoutRef, useState } from "react";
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
  /**
   * Content rendered inside the slide-out settings panel.
   * When provided, the hamburger button opens the panel.
   * Omit to hide the panel entirely.
   */
  settingsContent?: React.ReactNode;
};

/**
 * AISidebar is a navigation sidebar for AI chat applications.
 *
 * It displays a header with a title and action buttons, a search input,
 * a list of chat history items, and a user profile footer.
 *
 * When `settingsContent` is provided, the hamburger button opens a
 * slide-out settings panel over the sidebar content.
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
 *   settingsContent={<VoiceSettings />}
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
  settingsContent,
  ...props
}: AISidebarProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleMenuToggle = () => {
    setIsMenuOpen((prev) => !prev);
    onMenuToggle?.();
  };

  const handleMenuClose = () => setIsMenuOpen(false);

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
            onPress={handleMenuToggle}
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
                aria-current={item.isSelected ? "page" : undefined}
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

      {/* Slide-out settings panel — only rendered when settingsContent is provided */}
      {settingsContent && (
        <div
          className={clsx(
            "ai-sidebar-menu",
            isMenuOpen && "ai-sidebar-menu--open",
          )}
          aria-hidden={!isMenuOpen}
          role="region"
          aria-label="Settings"
        >
          <div className="ai-sidebar-menu-header">
            <TextStrong elementType="span">Settings</TextStrong>
            <IconButton
              aria-label="Close settings"
              variant="subtle"
              size="medium"
              onPress={handleMenuClose}
            >
              <IconX size="24" />
            </IconButton>
          </div>
          <div className="ai-sidebar-menu-content">
            {settingsContent}
          </div>
        </div>
      )}
    </div>
  );
}