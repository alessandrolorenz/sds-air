# Project Standards Documentation

## Table of Contents
1. [Coding Standards](#coding-standards)
2. [Naming Conventions](#naming-conventions)
3. [Code Formatting and Style](#code-formatting-and-style)
4. [Architectural Patterns](#architectural-patterns)
5. [Component Design Principles](#component-design-principles)
6. [Error Handling](#error-handling)
7. [Testing Methodologies](#testing-methodologies)
8. [Documentation Requirements](#documentation-requirements)
9. [Version Control Practices](#version-control-practices)
10. [Framework-Specific Conventions](#framework-specific-conventions)

---

## Coding Standards

### TypeScript Configuration

The project uses **strict TypeScript** with the following key settings:

```json
{
  "strict": true,
  "noUnusedLocals": true,
  "noUnusedParameters": true,
  "noFallthroughCasesInSwitch": true,
  "target": "ES2020",
  "module": "ESNext",
  "jsx": "react-jsx"
}
```

### ESLint Rules

Configured in [`.eslintrc.cjs`](../.eslintrc.cjs:1):

```javascript
{
  "extends": [
    "eslint:recommended",
    "plugin:@typescript-eslint/recommended",
    "plugin:react-hooks/recommended",
    "plugin:storybook/recommended"
  ],
  "rules": {
    "react-refresh/only-export-components": ["warn", { 
      "allowConstantExport": true 
    }]
  }
}
```

### Code Quality Standards

1. **No `any` types** - Always use proper TypeScript types
2. **No unused variables** - Clean up imports and declarations
3. **Explicit return types** - For exported functions (recommended)
4. **Proper error handling** - Use try-catch for async operations
5. **Accessibility first** - Use React Aria Components for WCAG compliance

---

## Naming Conventions

### Files and Directories

| Type | Convention | Example |
|------|-----------|---------|
| **Component Files** | PascalCase | `Button.tsx`, `InputField.tsx` |
| **CSS Files** | lowercase | `button.css`, `inputfield.css` |
| **Utility Files** | camelCase | `useAuth.ts`, `authService.ts` |
| **Type Files** | camelCase | `auth.ts`, `products.ts` |
| **Index Files** | lowercase | `index.ts`, `index.tsx` |
| **Figma Files** | PascalCase + suffix | `Button.figma.tsx` |
| **Story Files** | PascalCase + suffix | `Button.stories.tsx` |
| **Directories** | PascalCase or lowercase | `Button/`, `primitives/` |

### Variables and Functions

```typescript
// ✅ CORRECT

// Constants - UPPER_SNAKE_CASE or camelCase
const MAX_RETRY_COUNT = 3;
const defaultTheme = "light";

// Variables - camelCase
let userName = "John";
const isLoading = false;

// Functions - camelCase, verb-first
function getUserData() { }
function handleClick() { }
function validateEmail() { }

// Boolean variables - is/has/should prefix
const isActive = true;
const hasPermission = false;
const shouldRender = true;

// Event handlers - handle prefix
const handleSubmit = () => { };
const handleChange = () => { };

// ❌ INCORRECT
const UserName = "John";  // Should be camelCase
function GetUserData() { } // Should be camelCase
const active = true;       // Should be isActive
```

### Components and Types

```typescript
// ✅ CORRECT

// Component names - PascalCase
export function Button() { }
export function InputField() { }

// Type/Interface names - PascalCase
export type ButtonProps = { };
export interface UserData { }

// Enum names - PascalCase
enum UserRole {
  Admin = "admin",
  User = "user"
}

// Generic type parameters - Single uppercase letter or PascalCase
type Container<T> = { };
type Result<TData, TError> = { };

// ❌ INCORRECT
export function button() { }      // Should be PascalCase
export type buttonProps = { };    // Should be PascalCase
```

### CSS Classes

```css
/* ✅ CORRECT - BEM-like naming */

.button { }
.button-variant-primary { }
.button-size-small { }
.button-group { }
.button-group-align-center { }

/* Component-scoped classes */
.input { }
.input-field { }
.input-error { }

/* State classes with data attributes */
.button[data-hovered] { }
.button[data-disabled] { }
.button[data-focus-visible] { }

/* ❌ INCORRECT */
.Button { }              // Should be lowercase
.button_primary { }      // Use hyphens, not underscores
.buttonPrimary { }       // Use hyphens, not camelCase
```

### CSS Variables (Design Tokens)

```css
/* ✅ CORRECT - Follows Figma token structure */

/* Primitive tokens */
--sds-color-brand-800
--sds-size-space-400
--sds-typography-scale-03

/* Semantic tokens */
--sds-color-background-brand-default
--sds-color-text-default-default
--sds-font-body-base

/* Component-specific tokens */
--button-background-color
--button-border-color
--button-padding-x

/* ❌ INCORRECT */
--brandColor800          // Missing namespace and structure
--sds-brand-color        // Inconsistent structure
--buttonBackgroundColor  // Use hyphens, not camelCase
```

---

## Code Formatting and Style

### Prettier Configuration

```json
{
  "plugins": ["prettier-plugin-organize-imports"]
}
```

### Import Organization

Imports are automatically organized by `prettier-plugin-organize-imports`:

```typescript
// ✅ CORRECT - Auto-organized order

// 1. External dependencies
import { clsx } from "clsx";
import React, { ComponentPropsWithoutRef } from "react";
import { Button as RACButton } from "react-aria-components";

// 2. Path aliases (alphabetical)
import { useAuth } from "hooks";
import { Flex, Section } from "layout";
import { Button, Input } from "primitives";
import { AnchorOrButtonProps } from "utils";

// 3. Relative imports
import "./button.css";
```

### Component Structure

```typescript
// ✅ CORRECT - Consistent component structure

// 1. Imports
import { clsx } from "clsx";
import React from "react";
import "./component.css";

// 2. Types (Props first, then others)
export type ComponentProps = {
  variant?: "primary" | "secondary";
  size?: "small" | "medium";
  children?: React.ReactNode;
};

// 3. Component definition
export const Component = React.forwardRef<HTMLElement, ComponentProps>(
  function Component({ variant = "primary", size = "medium", ...props }, ref) {
    // 3a. Hooks
    const [state, setState] = React.useState(false);
    
    // 3b. Derived values
    const classNames = clsx(
      "component",
      `component-variant-${variant}`,
      `component-size-${size}`
    );
    
    // 3c. Event handlers
    const handleClick = () => {
      setState(true);
    };
    
    // 3d. Render
    return (
      <div className={classNames} ref={ref} {...props}>
        {props.children}
      </div>
    );
  }
);

// 4. Sub-components or related exports
export type ComponentGroupProps = { };
export function ComponentGroup(props: ComponentGroupProps) { }
```

### CSS Structure

```css
/* ✅ CORRECT - Consistent CSS structure */

/* 1. Base component styles */
.component {
  /* Layout properties */
  display: flex;
  position: relative;
  
  /* Box model */
  padding: var(--component-padding);
  margin: 0;
  
  /* Visual properties */
  background: var(--component-background);
  border: var(--component-border);
  border-radius: var(--component-radius);
  
  /* Typography */
  font: var(--component-font);
  color: var(--component-color);
  
  /* Other */
  cursor: pointer;
}

/* 2. Modifiers */
.component-variant-primary {
  --component-background: var(--sds-color-background-brand-default);
}

.component-size-small {
  --component-padding: var(--sds-size-space-200);
}

/* 3. States */
.component[data-hovered] {
  --component-background: var(--sds-color-background-brand-hover);
}

.component[data-disabled] {
  cursor: default;
  pointer-events: none;
}

/* 4. Nested elements */
.component > .icon {
  --icon-color: var(--component-color);
}
```

---

## Architectural Patterns

### Component Composition Pattern

**Principle**: Build complex components from simpler ones

```typescript
// ✅ CORRECT - Composition over configuration

// Simple components
function Button({ children, ...props }) {
  return <button {...props}>{children}</button>;
}

function Input({ ...props }) {
  return <input {...props} />;
}

// Composed component
function LoginForm() {
  return (
    <form>
      <Input type="email" placeholder="Email" />
      <Input type="password" placeholder="Password" />
      <Button type="submit">Login</Button>
    </form>
  );
}

// ❌ INCORRECT - Monolithic component
function LoginForm({ showEmail, showPassword, buttonText }) {
  return (
    <form>
      {showEmail && <input type="email" />}
      {showPassword && <input type="password" />}
      <button>{buttonText}</button>
    </form>
  );
}
```

### Container/Presentational Pattern

**Principle**: Separate data logic from presentation

```typescript
// ✅ CORRECT

// Presentational component (in ui/)
export function UserProfile({ user, onLogout }: UserProfileProps) {
  return (
    <div>
      <h1>{user.name}</h1>
      <Button onPress={onLogout}>Logout</Button>
    </div>
  );
}

// Container component (in examples/)
export function UserProfileContainer() {
  const { user, logout } = useAuth();
  
  return <UserProfile user={user} onLogout={logout} />;
}
```

### Provider Pattern

**Principle**: Use React Context for shared state

```typescript
// ✅ CORRECT - Following the established pattern

// 1. Define types (types/feature.ts)
export interface FeatureContextType {
  data: Data | null;
  isLoading: boolean;
  error: Error | null;
  fetchData: () => Promise<void>;
}

// 2. Create context (contexts/FeatureContext.tsx)
export const FeatureContext = createContext<FeatureContextType | null>(null);

// 3. Create hook (hooks/useFeature.ts)
export function useFeature(): FeatureContextType {
  const context = useContext(FeatureContext);
  if (!context) {
    throw new Error("useFeature must be used within FeatureProvider");
  }
  return context;
}

// 4. Create provider (providers/FeatureProvider.tsx)
export function FeatureProvider({ children }: { children?: ReactNode }) {
  const [data, setData] = useState<Data | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  
  const fetchData = async () => {
    setIsLoading(true);
    try {
      const result = await featureService.getData();
      setData(result);
    } catch (err) {
      setError(err as Error);
    } finally {
      setIsLoading(false);
    }
  };
  
  return (
    <FeatureContext.Provider value={{ data, isLoading, error, fetchData }}>
      {children}
    </FeatureContext.Provider>
  );
}

// 5. Create service (services/featureService.ts)
export const featureService = {
  async getData(): Promise<Data> {
    // API call or business logic
  }
};
```

### Forwarded Refs Pattern

**Principle**: Allow parent components to access child DOM elements

```typescript
// ✅ CORRECT - Using React.forwardRef

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  function Button({ className, ...props }, ref) {
    return (
      <button ref={ref} className={className} {...props} />
    );
  }
);

// Usage
function Parent() {
  const buttonRef = useRef<HTMLButtonElement>(null);
  
  return <Button ref={buttonRef}>Click me</Button>;
}
```

### Polymorphic Component Pattern

**Principle**: Components that can render as different elements

```typescript
// ✅ CORRECT - Button can be anchor or button

export type AnchorOrButtonProps = 
  | RACButtonProps 
  | ComponentPropsWithoutRef<typeof RACLink>;

export const Button = React.forwardRef(function Button(
  props: AnchorOrButtonProps,
  ref: React.ForwardedRef<HTMLElement>
) {
  return "href" in props ? (
    <RACLink {...props} ref={ref as React.ForwardedRef<HTMLAnchorElement>} />
  ) : (
    <RACButton {...props} ref={ref as React.ForwardedRef<HTMLButtonElement>} />
  );
});
```

---

## Component Design Principles

### 1. Single Responsibility

Each component should do one thing well.

```typescript
// ✅ CORRECT - Focused components

function Button({ children, ...props }) {
  return <button {...props}>{children}</button>;
}

function ButtonGroup({ children, align }) {
  return <div className={`button-group-${align}`}>{children}</div>;
}

// ❌ INCORRECT - Too many responsibilities
function Button({ children, grouped, align, ...props }) {
  return grouped ? (
    <div className={`button-group-${align}`}>
      <button {...props}>{children}</button>
    </div>
  ) : (
    <button {...props}>{children}</button>
  );
}
```

### 2. Prop Drilling Avoidance

Use context for deeply nested data.

```typescript
// ✅ CORRECT - Using context
function App() {
  return (
    <AuthProvider>
      <Header />
    </AuthProvider>
  );
}

function Header() {
  const { user } = useAuth();
  return <div>{user.name}</div>;
}

// ❌ INCORRECT - Prop drilling
function App() {
  const user = getUser();
  return <Header user={user} />;
}

function Header({ user }) {
  return <Nav user={user} />;
}

function Nav({ user }) {
  return <UserMenu user={user} />;
}
```

### 3. Controlled vs Uncontrolled

Prefer controlled components for form inputs.

```typescript
// ✅ CORRECT - Controlled component
function SearchInput() {
  const [value, setValue] = useState("");
  
  return (
    <input 
      value={value} 
      onChange={(e) => setValue(e.target.value)} 
    />
  );
}

// ⚠️ ACCEPTABLE - Uncontrolled for simple cases
function SimpleForm() {
  const inputRef = useRef<HTMLInputElement>(null);
  
  const handleSubmit = () => {
    console.log(inputRef.current?.value);
  };
  
  return <input ref={inputRef} />;
}
```

### 4. Accessibility First

Always use React Aria Components for accessible primitives.

```typescript
// ✅ CORRECT - Using React Aria
import { Button as RACButton } from "react-aria-components";

export function Button(props: ButtonProps) {
  return <RACButton {...props} />;
}

// ❌ INCORRECT - Raw HTML without accessibility
export function Button(props: ButtonProps) {
  return <button {...props} />;
}
```

### 5. CSS-in-CSS with Design Tokens

Use CSS files with design tokens, not inline styles.

```typescript
// ✅ CORRECT
import "./button.css";

export function Button({ variant = "primary" }) {
  return <button className={`button button-variant-${variant}`} />;
}

// button.css
.button-variant-primary {
  background: var(--sds-color-background-brand-default);
}

// ❌ INCORRECT - Inline styles
export function Button({ variant = "primary" }) {
  return (
    <button style={{ 
      background: variant === "primary" ? "#111" : "#444" 
    }} />
  );
}
```

---

## Error Handling

### Async Operations

```typescript
// ✅ CORRECT - Proper error handling

async function fetchData() {
  setIsLoading(true);
  setError(null);
  
  try {
    const data = await api.getData();
    setData(data);
  } catch (err) {
    setError(err as Error);
    console.error("Failed to fetch data:", err);
  } finally {
    setIsLoading(false);
  }
}
```

### Service Layer Errors

```typescript
// ✅ CORRECT - Service with error handling

export const authService = {
  async login(credentials: Credentials): Promise<User> {
    try {
      const response = await fetch("/api/login", {
        method: "POST",
        body: JSON.stringify(credentials)
      });
      
      if (!response.ok) {
        throw new Error(`Login failed: ${response.statusText}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error("Login error:", error);
      throw error; // Re-throw for caller to handle
    }
  }
};
```

### Component Error Boundaries

```typescript
// ✅ CORRECT - Error boundary for component trees

class ErrorBoundary extends React.Component<Props, State> {
  state = { hasError: false, error: null };
  
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }
  
  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Error caught by boundary:", error, errorInfo);
  }
  
  render() {
    if (this.state.hasError) {
      return <ErrorFallback error={this.state.error} />;
    }
    return this.props.children;
  }
}
```

---

## Testing Methodologies

### Unit Testing (Recommended)

While not currently implemented, the project structure supports:

```typescript
// Recommended: Component testing with React Testing Library

import { render, screen } from "@testing-library/react";
import { Button } from "./Button";

describe("Button", () => {
  it("renders with correct text", () => {
    render(<Button>Click me</Button>);
    expect(screen.getByText("Click me")).toBeInTheDocument();
  });
  
  it("calls onPress when clicked", () => {
    const handlePress = jest.fn();
    render(<Button onPress={handlePress}>Click me</Button>);
    screen.getByText("Click me").click();
    expect(handlePress).toHaveBeenCalledTimes(1);
  });
});
```

### Storybook for Visual Testing

```typescript
// ✅ CORRECT - Storybook story structure

import type { Meta, StoryObj } from "@storybook/react";
import { Button } from "./Button";

const meta: Meta<typeof Button> = {
  title: "Primitives/Button",
  component: Button,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof Button>;

export const Primary: Story = {
  args: {
    children: "Button",
    variant: "primary",
  },
};

export const Small: Story = {
  args: {
    children: "Button",
    size: "small",
  },
};
```

---

## Documentation Requirements

### Component Documentation

```typescript
// ✅ CORRECT - Well-documented component

/**
 * A button component that can render as a button or link
 * 
 * @example
 * ```tsx
 * <Button variant="primary" size="medium">
 *   Click me
 * </Button>
 * ```
 */
export type ButtonProps = {
  /**
   * The visual style of the button
   * @default "primary"
   */
  variant?: "primary" | "neutral" | "subtle";
  
  /**
   * The size of the button
   * @default "medium"
   */
  size?: "small" | "medium";
  
  /**
   * Button content
   */
  children?: React.ReactNode;
};
```

### Service Documentation

```typescript
// ✅ CORRECT - Documented service

/**
 * Authentication service for user login/logout operations
 */
export const authService = {
  /**
   * Authenticates a user with email and password
   * 
   * @param credentials - User email and password
   * @returns Promise resolving to authenticated user
   * @throws Error if authentication fails
   * 
   * @example
   * ```ts
   * const user = await authService.login({
   *   email: "user@example.com",
   *   password: "password123"
   * });
   * ```
   */
  async login(credentials: Credentials): Promise<User> {
    // Implementation
  }
};
```

### README Requirements

Each major directory should have a README explaining:
- Purpose of the directory
- Key files and their roles
- Usage examples
- Related documentation

---

## Version Control Practices

### Commit Messages

Follow conventional commits format:

```
type(scope): subject

body (optional)

footer (optional)
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

**Examples:**
```
feat(button): add danger variant
fix(input): resolve focus ring issue
docs(readme): update setup instructions
refactor(auth): simplify login flow
```

### Branch Naming

```
feature/button-danger-variant
fix/input-focus-ring
docs/update-readme
refactor/auth-service
```

### Pull Request Guidelines

1. **Title**: Clear, descriptive summary
2. **Description**: What, why, and how
3. **Screenshots**: For UI changes
4. **Testing**: How to test the changes
5. **Breaking Changes**: Clearly marked

---

## Framework-Specific Conventions

### React Aria Components

Always use React Aria Components for interactive elements:

```typescript
// ✅ CORRECT
import { 
  Button as RACButton,
  TextField as RACTextField,
  Select as RACSelect
} from "react-aria-components";

// Wrap with custom styling
export function Button(props: ButtonProps) {
  return <RACButton {...props} className="button" />;
}
```

### Figma Code Connect

```typescript
// ✅ CORRECT - Code Connect structure

import figma from "@figma/code-connect";
import { Button } from "primitives";

figma.connect(Button, "<FIGMA_BUTTONS_BUTTON>", {
  props: {
    label: figma.string("Label"),
    variant: figma.enum("Variant", {
      Primary: "primary",
      Neutral: "neutral",
    }),
    size: figma.enum("Size", {
      Small: "small",
    }),
  },
  example: ({ label, ...props }) => (
    <Button {...props}>{label}</Button>
  ),
});
```

### Vite Configuration

Use path aliases defined in `tsconfig.json`:

```typescript
// ✅ CORRECT - Using path aliases
import { Button } from "primitives";
import { useAuth } from "hooks";
import { Flex } from "layout";

// ❌ INCORRECT - Relative imports for aliased paths
import { Button } from "../../ui/primitives/Button/Button";
```

### CSS Custom Properties

Always use design tokens:

```css
/* ✅ CORRECT */
.button {
  background: var(--sds-color-background-brand-default);
  padding: var(--sds-size-space-300);
  font: var(--sds-font-body-base);
}

/* ❌ INCORRECT */
.button {
  background: #111;
  padding: 12px;
  font-size: 16px;
}
```

---

## Summary Checklist

When creating new code, ensure:

- [ ] TypeScript strict mode compliance
- [ ] Proper naming conventions (PascalCase for components, camelCase for functions)
- [ ] CSS follows BEM-like structure with design tokens
- [ ] Components use React Aria for accessibility
- [ ] Proper error handling in async operations
- [ ] JSDoc comments for exported functions/types
- [ ] Path aliases used instead of relative imports
- [ ] CSS variables for all styling values
- [ ] Figma Code Connect definitions for UI components
- [ ] Storybook stories for visual documentation
- [ ] Consistent file structure (component, styles, types)
- [ ] No prop drilling (use context for deep data)
- [ ] Forwarded refs for DOM access
- [ ] Conventional commit messages