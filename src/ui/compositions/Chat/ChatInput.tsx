import { clsx } from "clsx";
import { Flex } from "layout";
import { IconButton } from "primitives";
import { forwardRef, KeyboardEvent, useRef } from "react";
import {
  TextArea as RACTextArea,
  type TextAreaProps as RACTextAreaProps,
} from "react-aria-components";
import { IconArrowUp, IconCode, IconImage, IconMic } from "icons";
import "./chatinput.css";

export type ChatInputProps = Omit<RACTextAreaProps, "onKeyDown"> & {
  /**
   * Callback fired when the submit button is clicked or Enter is pressed
   */
  onSubmit?: () => void;
  /**
   * Callback fired when the image upload button is clicked
   */
  onImageUpload?: () => void;
  /**
   * Callback fired when the code insert button is clicked
   */
  onCodeInsert?: () => void;
  /**
   * Callback fired when the voice input button is clicked
   */
  onVoiceInput?: () => void;
  /**
   * Whether the submit button should be disabled
   * @default true when value is empty
   */
  isSubmitDisabled?: boolean;
};

export const ChatInput = forwardRef<HTMLTextAreaElement, ChatInputProps>(
  function ChatInput(
    {
      className,
      value,
      onChange,
      onSubmit,
      onImageUpload,
      onCodeInsert,
      onVoiceInput,
      isSubmitDisabled,
      placeholder = "What would you like to know?",
      ...props
    },
    ref,
  ) {
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const mergedRef = ref || textareaRef;

    // Determine if submit should be disabled
    const hasContent =
      typeof value === "string" ? value.trim().length > 0 : false;
    const submitDisabled = isSubmitDisabled ?? !hasContent;

    // Handle keyboard shortcuts
    const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
      // Enter without Shift submits
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        if (!submitDisabled && onSubmit) {
          onSubmit();
        }
      }
      // Shift+Enter adds new line (default behavior)
    };

    const classNames = clsx(className, "chat-input");

    return (
      <div className={classNames}>
        <RACTextArea
          ref={mergedRef}
          className="chat-input-textarea"
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          onKeyDown={handleKeyDown}
          {...props}
        />

        <Flex
          className="chat-input-actions"
          direction="row"
          alignPrimary="space-between"
          alignSecondary="center"
        >
          <Flex
            className="chat-input-actions-left"
            direction="row"
            gap="200"
            alignSecondary="center"
          >
            <IconButton
              variant="subtle"
              size="small"
              aria-label="Upload image"
              onPress={onImageUpload}
            >
              <IconImage />
            </IconButton>

            <IconButton
              variant="subtle"
              size="small"
              aria-label="Insert code"
              onPress={onCodeInsert}
            >
              <IconCode />
            </IconButton>

            <IconButton
              variant="subtle"
              size="small"
              aria-label="Voice input"
              onPress={onVoiceInput}
            >
              <IconMic />
            </IconButton>
          </Flex>

          <IconButton
            variant="primary"
            size="small"
            aria-label="Submit message"
            onPress={onSubmit}
            isDisabled={submitDisabled}
          >
            <IconArrowUp />
          </IconButton>
        </Flex>
      </div>
    );
  },
);