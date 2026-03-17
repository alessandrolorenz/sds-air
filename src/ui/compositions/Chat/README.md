# ChatInput Component

A pixel-perfect chat input component with action buttons for image upload, code insertion, voice input, and message submission. Designed for AI chat interfaces with keyboard shortcuts and accessibility features.

## Visual Reference

- **Figma Design**: AI Chat Box component
- **States**: Default (empty) and Active (with content)
- **Design System**: SDS Air Design System

## Features

- ✅ Auto-expanding textarea
- ✅ Keyboard shortcuts (Enter to submit, Shift+Enter for new line)
- ✅ Action buttons for media and code insertion
- ✅ Smart submit button state (disabled when empty)
- ✅ Full accessibility support with ARIA labels
- ✅ Design token-based styling
- ✅ React.forwardRef pattern for ref forwarding
- ✅ TypeScript strict mode compliance

## Installation

```tsx
import { ChatInput } from "ui/compositions/Chat";
```

## Props API

### ChatInputProps

Extends `Omit<TextAreaProps, "onKeyDown">` from `react-aria-components`.

| Prop | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| `value` | `string` | No | - | Controlled value of the textarea |
| `onChange` | `(e: ChangeEvent) => void` | No | - | Callback fired when textarea value changes |
| `onSubmit` | `() => void` | No | - | Callback fired when submit button is clicked or Enter is pressed |
| `onImageUpload` | `() => void` | No | - | Callback fired when image upload button is clicked |
| `onCodeInsert` | `() => void` | No | - | Callback fired when code insert button is clicked |
| `onVoiceInput` | `() => void` | No | - | Callback fired when voice input button is clicked |
| `isSubmitDisabled` | `boolean` | No | `!hasContent` | Whether the submit button should be disabled |
| `placeholder` | `string` | No | `"What would you like to know?"` | Placeholder text for the textarea |
| `className` | `string` | No | - | Additional CSS class names |

All other props from [`TextAreaProps`](https://react-spectrum.adobe.com/react-aria/TextArea.html) are supported except `onKeyDown` (handled internally for keyboard shortcuts).

## Usage Examples

### Basic Usage

```tsx
import { useState } from "react";
import { ChatInput } from "ui/compositions/Chat";

function ChatExample() {
  const [message, setMessage] = useState("");

  return (
    <ChatInput
      value={message}
      onChange={(e) => setMessage(e.target.value)}
      onSubmit={() => {
        console.log("Sending:", message);
        setMessage("");
      }}
    />
  );
}
```

### With All Callbacks

```tsx
function ChatWithActions() {
  const [message, setMessage] = useState("");

  return (
    <ChatInput
      value={message}
      onChange={(e) => setMessage(e.target.value)}
      onSubmit={() => {
        sendMessage(message);
        setMessage("");
      }}
      onImageUpload={() => openImagePicker()}
      onCodeInsert={() => insertCodeBlock()}
      onVoiceInput={() => startVoiceRecording()}
    />
  );
}
```

### Controlled Component Pattern

```tsx
function ControlledChat() {
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!message.trim()) return;
    
    setIsSubmitting(true);
    try {
      await sendMessage(message);
      setMessage("");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ChatInput
      value={message}
      onChange={(e) => setMessage(e.target.value)}
      onSubmit={handleSubmit}
      isSubmitDisabled={isSubmitting || !message.trim()}
    />
  );
}
```

### Custom Placeholder

```tsx
<ChatInput
  value={message}
  onChange={(e) => setMessage(e.target.value)}
  placeholder="Ask me anything about your project..."
  onSubmit={handleSubmit}
/>
```

### With Ref Forwarding

```tsx
function ChatWithFocus() {
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    // Auto-focus on mount
    inputRef.current?.focus();
  }, []);

  return (
    <ChatInput
      ref={inputRef}
      value={message}
      onChange={(e) => setMessage(e.target.value)}
      onSubmit={handleSubmit}
    />
  );
}
```

## Accessibility

### ARIA Labels

All interactive elements have descriptive ARIA labels:

- **Image button**: `"Upload image"`
- **Code button**: `"Insert code"`
- **Voice button**: `"Voice input"`
- **Submit button**: `"Submit message"`

### Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Enter` | Submit message (when not empty) |
| `Shift + Enter` | Insert new line |

### Screen Reader Support

- Textarea is properly labeled with placeholder text
- Button states (disabled/enabled) are announced
- Focus management follows logical tab order

### Focus Management

1. Textarea receives focus first
2. Tab moves through action buttons left to right
3. Submit button is last in tab order
4. Focus visible indicators on all interactive elements

## Design Specifications

### Container

- **Width**: `400px`
- **Padding**: `16px` ([`--sds-size-space-400`](../../theme.css))
- **Border Radius**: `16px` ([`--sds-size-radius-400`](../../theme.css))
- **Border**: `1px solid` ([`--sds-color-border-default-default`](../../theme.css))
- **Background**: [`--sds-color-background-default-default`](../../theme.css) (`#FFFFFF`)
- **Gap**: `24px` ([`--sds-size-space-600`](../../theme.css))

### Textarea

- **Font**: [`--sds-font-body-base`](../../theme.css) (16px, 400 weight, Inter)
- **Line Height**: `1.4em`
- **Color**: [`--sds-color-text-default-default`](../../theme.css) (`#1E1E1E`)
- **Placeholder Color**: [`--sds-color-text-default-tertiary`](../../theme.css) (`#B3B3B3`)
- **Min Height**: `22px` (single line)
- **Auto-expand**: Yes (based on content)

### Icon Buttons

#### Size (Small)
- **Padding**: `8px` ([`--sds-size-space-200`](../../theme.css))
- **Border Radius**: [`--sds-size-radius-full`](../../theme.css) (fully rounded)
- **Icon Size**: `20px`

#### Subtle Variant (Left Group)
- **Background**: Transparent
- **Icon Color**: [`--sds-color-icon-default-default`](../../theme.css)
- **Hover**: Subtle background change

#### Primary Variant (Submit Button)

**Disabled State:**
- **Background**: [`--sds-color-background-disabled-default`](../../theme.css) (`#D9D9D9`)
- **Border**: [`--sds-color-border-disabled-default`](../../theme.css) (`#B3B3B3`)
- **Icon Color**: [`--sds-color-icon-disabled-default`](../../theme.css) (`#B3B3B3`)

**Active State:**
- **Background**: [`--sds-color-background-brand-default`](../../theme.css) (`#2C2C2C`)
- **Border**: [`--sds-color-border-brand-default`](../../theme.css) (`#2C2C2C`)
- **Icon Color**: [`--sds-color-icon-brand-on-brand`](../../theme.css) (`#F5F5F5`)

### Arrow Icon
- **Size**: `11.67px × 11.67px`

## Integration Guidelines

### State Management

The component is designed as a **controlled component**. You must manage the `value` state externally:

```tsx
const [message, setMessage] = useState("");

<ChatInput
  value={message}
  onChange={(e) => setMessage(e.target.value)}
/>
```

### Event Handling

#### Submit Behavior

The submit callback is triggered in two ways:
1. Clicking the submit button
2. Pressing `Enter` (without Shift)

The submit button is automatically disabled when:
- The textarea is empty (no content)
- `isSubmitDisabled` prop is explicitly set to `true`

```tsx
const handleSubmit = () => {
  if (!message.trim()) return;
  
  // Send message
  sendToAPI(message);
  
  // Clear input
  setMessage("");
};
```

#### Action Buttons

Action button callbacks are optional. If not provided, the buttons will still render but won't perform any action:

```tsx
<ChatInput
  value={message}
  onChange={setMessage}
  onImageUpload={() => {
    // Open file picker
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = handleImageSelect;
    input.click();
  }}
  onCodeInsert={() => {
    // Insert code block template
    setMessage(prev => prev + '\n```\n\n```\n');
  }}
  onVoiceInput={() => {
    // Start voice recording
    startRecording();
  }}
/>
```

### Integration with Chat Context

```tsx
import { useChat } from "contexts/ChatContext";

function ChatInterface() {
  const { sendMessage, isLoading } = useChat();
  const [input, setInput] = useState("");

  const handleSubmit = async () => {
    if (!input.trim() || isLoading) return;
    
    await sendMessage(input);
    setInput("");
  };

  return (
    <ChatInput
      value={input}
      onChange={(e) => setInput(e.target.value)}
      onSubmit={handleSubmit}
      isSubmitDisabled={isLoading}
      placeholder="Ask your question..."
    />
  );
}
```

### Best Practices

1. **Always clear the input after successful submission**:
   ```tsx
   onSubmit={() => {
     sendMessage(message);
     setMessage(""); // Clear after send
   }}
   ```

2. **Disable submit during async operations**:
   ```tsx
   const [isLoading, setIsLoading] = useState(false);
   
   <ChatInput
     isSubmitDisabled={isLoading}
     onSubmit={async () => {
       setIsLoading(true);
       await sendMessage(message);
       setIsLoading(false);
       setMessage("");
     }}
   />
   ```

3. **Validate input before submission**:
   ```tsx
   const isValid = message.trim().length > 0;
   
   <ChatInput
     isSubmitDisabled={!isValid}
     onSubmit={() => {
       if (isValid) {
         sendMessage(message);
         setMessage("");
       }
     }}
   />
   ```

4. **Use ref for programmatic focus**:
   ```tsx
   const inputRef = useRef<HTMLTextAreaElement>(null);
   
   // Focus after message sent
   const handleSubmit = () => {
     sendMessage(message);
     setMessage("");
     inputRef.current?.focus();
   };
   ```

## Component Structure

```
ChatInput
├── Container (.chat-input)
│   ├── Textarea (.chat-input-textarea)
│   └── Actions Bar (.chat-input-actions)
│       ├── Left Group (.chat-input-actions-left)
│       │   ├── Image Button (IconButton)
│       │   ├── Code Button (IconButton)
│       │   └── Voice Button (IconButton)
│       └── Submit Button (IconButton)
```

## CSS Classes

| Class | Element | Purpose |
|-------|---------|---------|
| `.chat-input` | Container | Main wrapper with border and padding |
| `.chat-input-textarea` | Textarea | Input field styling |
| `.chat-input-actions` | Flex container | Action buttons wrapper |
| `.chat-input-actions-left` | Flex container | Left group of action buttons |
| `.icon-button` | Button | Icon button base styles |

## Dependencies

- [`react-aria-components`](https://react-spectrum.adobe.com/react-aria/) - TextArea component
- [`clsx`](https://github.com/lukeed/clsx) - Conditional class names
- [`layout/Flex`](../../layout/Flex/Flex.tsx) - Flex layout component
- [`primitives/IconButton`](../../primitives/IconButton/IconButton.tsx) - Icon button component
- [`icons`](../../icons/index.ts) - Icon components (IconArrowUp, IconCode, IconImage, IconMic)

## Related Components

- [`IconButton`](../../primitives/IconButton/IconButton.tsx) - Used for all action buttons
- [`Flex`](../../layout/Flex/Flex.tsx) - Used for layout structure
- [`TextArea`](https://react-spectrum.adobe.com/react-aria/TextArea.html) - Base textarea from React Aria

## Browser Support

Supports all modern browsers:
- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)

## TypeScript

Full TypeScript support with strict mode enabled. All props are properly typed, and the component uses `React.forwardRef` for ref forwarding.

```tsx
import type { ChatInputProps } from "ui/compositions/Chat";

const props: ChatInputProps = {
  value: "",
  onChange: (e) => console.log(e.target.value),
  onSubmit: () => console.log("Submit"),
};
```

## Testing

The component includes Storybook stories for visual testing:

- **Default**: Empty state with default placeholder
- **WithContent**: Pre-filled with sample text
- **MultiLine**: Demonstrates auto-expansion with multi-line content
- **WithCallbacks**: All callbacks wired with console logs
- **CustomPlaceholder**: Custom placeholder text

Run Storybook to test interactively:
```bash
npm run storybook
```

## License

Part of the SDS Air Design System.