# Component Creation Guide

## Table of Contents
1. [Overview](#overview)
2. [Before You Start](#before-you-start)
3. [Creating a Primitive Component](#creating-a-primitive-component)
4. [Creating a Composition Component](#creating-a-composition-component)
5. [Creating a Data Provider](#creating-a-data-provider)
6. [Adding Figma Code Connect](#adding-figma-code-connect)
7. [Adding Storybook Stories](#adding-storybook-stories)
8. [Complete Example: Badge Component](#complete-example-badge-component)
9. [Testing Your Component](#testing-your-component)
10. [Checklist](#checklist)

---

## Overview

This guide provides step-by-step instructions for creating new components in the SDS project, following established patterns and conventions.

### Component Types

1. **Primitives** - Atomic UI components (Button, Input, etc.)
2. **Compositions** - Complex arrangements of primitives (Hero, Panel, etc.)
3. **Layout** - Structural components (Flex, Grid, Section)
4. **Data Providers** - State management components

---

## Before You Start

### Prerequisites

1. **Understand the component hierarchy**
   - Review [`docs/PROJECT_STRUCTURE.md`](./PROJECT_STRUCTURE.md)
   - Identify if your component is a primitive or composition

2. **Check existing components**
   - Search [`src/ui/primitives/`](../src/ui/primitives/) for similar components
   - Review [`src/ui/compositions/`](../src/ui/compositions/) for patterns

3. **Review design tokens**
   - Check [`src/theme.css`](../src/theme.css:1) for available tokens
   - Ensure you use CSS variables, not hardcoded values

4. **Plan accessibility**
   - Identify the appropriate React Aria Component
   - Review [React Aria Components docs](https://react-spectrum.adobe.com/react-aria/components.html)

---

## Creating a Primitive Component

### Step 1: Create Component Directory

```bash
# Navigate to primitives directory
cd src/ui/primitives

# Create component directory (PascalCase)
mkdir Badge
cd Badge
```

### Step 2: Create Component File

**File: `src/ui/primitives/Badge/Badge.tsx`**

```typescript
import { clsx } from "clsx";
import React, { ComponentPropsWithoutRef } from "react";
import "./badge.css";

/**
 * Badge component for displaying status or count indicators
 * 
 * @example
 * ```tsx
 * <Badge variant="primary">New</Badge>
 * <Badge variant="success" size="small">5</Badge>
 * ```
 */
export type BadgeProps = ComponentPropsWithoutRef<"span"> & {
  /**
   * Visual style variant
   * @default "neutral"
   */
  variant?: "primary" | "neutral" | "success" | "danger" | "warning";
  
  /**
   * Size of the badge
   * @default "medium"
   */
  size?: "small" | "medium";
  
  /**
   * Badge content
   */
  children?: React.ReactNode;
};

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  function Badge(
    { 
      className, 
      variant = "neutral", 
      size = "medium", 
      children,
      ...props 
    },
    ref
  ) {
    const classNames = clsx(
      className,
      "badge",
      `badge-variant-${variant}`,
      `badge-size-${size}`
    );
    
    return (
      <span className={classNames} ref={ref} {...props}>
        {children}
      </span>
    );
  }
);
```

### Step 3: Create CSS File

**File: `src/ui/primitives/Badge/badge.css`**

```css
.badge {
  /* Layout */
  display: inline-flex;
  align-items: center;
  justify-content: center;
  
  /* Box model */
  padding: var(--badge-padding-y) var(--badge-padding-x);
  border-radius: var(--sds-size-radius-full);
  
  /* Visual */
  background: var(--badge-background-color);
  color: var(--badge-color);
  
  /* Typography */
  font: var(--badge-font);
  line-height: 1;
  white-space: nowrap;
}

/* Size variants */
.badge-size-small {
  --badge-font: var(--sds-font-body-small-strong);
  --badge-padding-x: var(--sds-size-space-200);
  --badge-padding-y: var(--sds-size-space-050);
}

.badge-size-medium {
  --badge-font: var(--sds-font-body-base);
  --badge-padding-x: var(--sds-size-space-300);
  --badge-padding-y: var(--sds-size-space-100);
}

/* Color variants */
.badge-variant-primary {
  --badge-background-color: var(--sds-color-background-brand-default);
  --badge-color: var(--sds-color-text-brand-on-brand);
}

.badge-variant-neutral {
  --badge-background-color: var(--sds-color-background-neutral-secondary);
  --badge-color: var(--sds-color-text-neutral-default);
}

.badge-variant-success {
  --badge-background-color: var(--sds-color-background-positive-secondary);
  --badge-color: var(--sds-color-text-positive-default);
}

.badge-variant-danger {
  --badge-background-color: var(--sds-color-background-danger-secondary);
  --badge-color: var(--sds-color-text-danger-default);
}

.badge-variant-warning {
  --badge-background-color: var(--sds-color-background-warning-secondary);
  --badge-color: var(--sds-color-text-warning-default);
}
```

### Step 4: Export from Index

**File: `src/ui/primitives/index.ts`**

```typescript
// Add to existing exports
export * from "./Badge/Badge";
```

### Step 5: Verify Import Alias

Ensure the component can be imported using the `primitives` alias:

```typescript
// This should work after Step 4
import { Badge } from "primitives";
```

---

## Creating a Composition Component

Compositions are built from primitives and layouts.

### Step 1: Create Composition File

**File: `src/ui/compositions/Cards/ProductCard.tsx`**

```typescript
import { Flex } from "layout";
import { Badge, Button, Image, Text } from "primitives";
import { ComponentPropsWithoutRef } from "react";

/**
 * Product card composition showing product image, details, and actions
 */
export type ProductCardProps = ComponentPropsWithoutRef<"div"> & {
  /**
   * Product name
   */
  title: string;
  
  /**
   * Product description
   */
  description?: string;
  
  /**
   * Product price
   */
  price: string;
  
  /**
   * Product image URL
   */
  imageUrl: string;
  
  /**
   * Badge text (e.g., "New", "Sale")
   */
  badge?: string;
  
  /**
   * Click handler for primary action
   */
  onAddToCart?: () => void;
};

export function ProductCard({
  title,
  description,
  price,
  imageUrl,
  badge,
  onAddToCart,
  ...props
}: ProductCardProps) {
  return (
    <Flex direction="column" gap="300" {...props}>
      {/* Image with optional badge */}
      <div style={{ position: "relative" }}>
        <Image 
          src={imageUrl} 
          alt={title}
          aspectRatio="square"
          size="fill"
        />
        {badge && (
          <Badge 
            variant="primary" 
            style={{ 
              position: "absolute", 
              top: "var(--sds-size-space-200)",
              right: "var(--sds-size-space-200)"
            }}
          >
            {badge}
          </Badge>
        )}
      </div>
      
      {/* Content */}
      <Flex direction="column" gap="200">
        <Text variant="heading" size="small">{title}</Text>
        {description && (
          <Text variant="body" color="secondary">{description}</Text>
        )}
        <Text variant="price">{price}</Text>
      </Flex>
      
      {/* Actions */}
      {onAddToCart && (
        <Button variant="primary" onPress={onAddToCart}>
          Add to Cart
        </Button>
      )}
    </Flex>
  );
}
```

### Step 2: Export from Index

**File: `src/ui/compositions/index.ts`**

```typescript
// Add to existing exports
export * from "./Cards/ProductCard";
```

---

## Creating a Data Provider

### Step 1: Define Types

**File: `src/data/types/cart.ts`**

```typescript
/**
 * Cart item
 */
export type CartItem = {
  id: string;
  productId: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl: string;
};

/**
 * Cart context type
 */
export interface CartContextType {
  /**
   * Items in the cart
   */
  items: CartItem[];
  
  /**
   * Total number of items
   */
  itemCount: number;
  
  /**
   * Total price
   */
  total: number;
  
  /**
   * Add item to cart
   */
  addItem: (item: Omit<CartItem, "quantity">) => void;
  
  /**
   * Remove item from cart
   */
  removeItem: (itemId: string) => void;
  
  /**
   * Update item quantity
   */
  updateQuantity: (itemId: string, quantity: number) => void;
  
  /**
   * Clear all items
   */
  clearCart: () => void;
}
```

### Step 2: Create Context

**File: `src/data/contexts/CartContext.tsx`**

```typescript
import { createContext } from "react";
import { CartContextType } from "../types/cart";

/**
 * Cart context
 */
export const CartContext = createContext<CartContextType | null>(null);
```

### Step 3: Create Hook

**File: `src/data/hooks/useCart.ts`**

```typescript
import { useContext } from "react";
import { CartContext } from "../contexts/CartContext";
import { CartContextType } from "../types/cart";

/**
 * Hook to access cart context
 * @throws Error if used outside of CartProvider
 */
export function useCart(): CartContextType {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
```

### Step 4: Create Service

**File: `src/data/services/cartService.ts`**

```typescript
import { CartItem } from "../types/cart";

/**
 * Cart service for managing cart data
 */
export const cartService = {
  /**
   * Get cart items from storage
   */
  getItems(): CartItem[] {
    const stored = localStorage.getItem("cart-items");
    return stored ? JSON.parse(stored) : [];
  },
  
  /**
   * Save cart items to storage
   */
  saveItems(items: CartItem[]): void {
    localStorage.setItem("cart-items", JSON.stringify(items));
  },
  
  /**
   * Clear cart storage
   */
  clearItems(): void {
    localStorage.removeItem("cart-items");
  },
};
```

### Step 5: Create Provider

**File: `src/data/providers/CartProvider.tsx`**

```typescript
import { ReactNode, useMemo, useState } from "react";
import { CartContext } from "../contexts/CartContext";
import { cartService } from "../services/cartService";
import { CartItem } from "../types/cart";

export function CartProvider({ children }: { children?: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => 
    cartService.getItems()
  );
  
  // Calculate derived values
  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );
  
  const total = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items]
  );
  
  // Actions
  const addItem = (newItem: Omit<CartItem, "quantity">) => {
    setItems((current) => {
      const existing = current.find((item) => item.id === newItem.id);
      
      let updated: CartItem[];
      if (existing) {
        // Increment quantity
        updated = current.map((item) =>
          item.id === newItem.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      } else {
        // Add new item
        updated = [...current, { ...newItem, quantity: 1 }];
      }
      
      cartService.saveItems(updated);
      return updated;
    });
  };
  
  const removeItem = (itemId: string) => {
    setItems((current) => {
      const updated = current.filter((item) => item.id !== itemId);
      cartService.saveItems(updated);
      return updated;
    });
  };
  
  const updateQuantity = (itemId: string, quantity: number) => {
    setItems((current) => {
      const updated = current.map((item) =>
        item.id === itemId ? { ...item, quantity } : item
      );
      cartService.saveItems(updated);
      return updated;
    });
  };
  
  const clearCart = () => {
    setItems([]);
    cartService.clearItems();
  };
  
  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        total,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
```

### Step 6: Export from Index Files

**File: `src/data/hooks/index.ts`**

```typescript
export * from "./useCart";
```

**File: `src/data/providers/index.ts`**

```typescript
export * from "./CartProvider";
```

### Step 7: Add to AllProviders

**File: `src/data/providers/AllProviders.tsx`**

```typescript
import { CartProvider } from "./CartProvider";

export function AllProviders({ children }: { children?: ReactNode }) {
  return (
    <AuthProvider>
      <PricingProvider>
        <ProductsProvider>
          <CartProvider>
            {children}
          </CartProvider>
        </ProductsProvider>
      </PricingProvider>
    </AuthProvider>
  );
}
```

---

## Adding Figma Code Connect

### Step 1: Create Code Connect File

**File: `src/figma/primitives/Badge.figma.tsx`**

```typescript
import figma from "@figma/code-connect";
import { Badge } from "primitives";

figma.connect(Badge, "<FIGMA_BADGES_BADGE>", {
  props: {
    children: figma.string("Label"),
    variant: figma.enum("Variant", {
      Primary: "primary",
      Neutral: "neutral",
      Success: "success",
      Danger: "danger",
      Warning: "warning",
    }),
    size: figma.enum("Size", {
      Small: "small",
      Medium: "medium",
    }),
  },
  example: ({ children, ...props }) => (
    <Badge {...props}>{children}</Badge>
  ),
});
```

### Step 2: Add to Figma Config

**File: `figma.config.json`**

```json
{
  "codeConnect": {
    "documentUrlSubstitutions": {
      "<FIGMA_BADGES_BADGE>": "https://figma.com/design/YOUR_FILE_KEY?node-id=NODE_ID"
    }
  }
}
```

### Step 3: Publish to Figma

```bash
npx figma connect publish
```

---

## Adding Storybook Stories

### Step 1: Create Story File

**File: `src/stories/primitives/Badge.stories.tsx`**

```typescript
import type { Meta, StoryObj } from "@storybook/react";
import { Badge } from "primitives";

const meta: Meta<typeof Badge> = {
  title: "Primitives/Badge",
  component: Badge,
  tags: ["autodocs"],
  argTypes: {
    variant: {
      control: "select",
      options: ["primary", "neutral", "success", "danger", "warning"],
    },
    size: {
      control: "select",
      options: ["small", "medium"],
    },
  },
};

export default meta;
type Story = StoryObj<typeof Badge>;

export const Primary: Story = {
  args: {
    children: "New",
    variant: "primary",
  },
};

export const Success: Story = {
  args: {
    children: "Active",
    variant: "success",
  },
};

export const Danger: Story = {
  args: {
    children: "Error",
    variant: "danger",
  },
};

export const Small: Story = {
  args: {
    children: "5",
    variant: "primary",
    size: "small",
  },
};

export const AllVariants: Story = {
  render: () => (
    <div style={{ display: "flex", gap: "var(--sds-size-space-300)" }}>
      <Badge variant="primary">Primary</Badge>
      <Badge variant="neutral">Neutral</Badge>
      <Badge variant="success">Success</Badge>
      <Badge variant="danger">Danger</Badge>
      <Badge variant="warning">Warning</Badge>
    </div>
  ),
};
```

### Step 2: View in Storybook

```bash
npm run storybook
```

Navigate to `http://localhost:6006` and find your component.

---

## Complete Example: Badge Component

Here's the complete file structure for the Badge component:

```
src/
├── ui/
│   └── primitives/
│       ├── Badge/
│       │   ├── Badge.tsx          # Component implementation
│       │   └── badge.css          # Component styles
│       └── index.ts               # Export Badge
│
├── figma/
│   └── primitives/
│       └── Badge.figma.tsx        # Figma Code Connect
│
└── stories/
    └── primitives/
        └── Badge.stories.tsx      # Storybook stories
```

### Usage Example

```typescript
import { Badge } from "primitives";

function ProductList() {
  return (
    <div>
      <h2>
        Products 
        <Badge variant="primary" size="small">12</Badge>
      </h2>
      
      <div>
        <Badge variant="success">In Stock</Badge>
        <Badge variant="danger">Out of Stock</Badge>
        <Badge variant="warning">Low Stock</Badge>
      </div>
    </div>
  );
}
```

---

## Testing Your Component

### Manual Testing Checklist

1. **Visual Testing**
   - [ ] Component renders correctly in Storybook
   - [ ] All variants display properly
   - [ ] Responsive behavior works as expected
   - [ ] Dark mode support (if applicable)

2. **Functionality Testing**
   - [ ] Props work as documented
   - [ ] Event handlers fire correctly
   - [ ] Ref forwarding works
   - [ ] Keyboard navigation (for interactive components)

3. **Accessibility Testing**
   - [ ] Screen reader announces correctly
   - [ ] Keyboard navigation works
   - [ ] Focus indicators visible
   - [ ] ARIA attributes present

4. **Integration Testing**
   - [ ] Works with other components
   - [ ] Import alias works (`primitives`, `layout`, etc.)
   - [ ] CSS doesn't conflict with other components

### Browser Testing

Test in:
- [ ] Chrome/Edge (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)

### Responsive Testing

Test at breakpoints:
- [ ] Mobile (320px - 767px)
- [ ] Tablet (768px - 1023px)
- [ ] Desktop (1024px+)

---

## Checklist

### Before Committing

- [ ] Component follows naming conventions
- [ ] TypeScript types are properly defined
- [ ] JSDoc comments added
- [ ] CSS uses design tokens (no hardcoded values)
- [ ] Component exported from index.ts
- [ ] Figma Code Connect added (if applicable)
- [ ] Storybook story created
- [ ] Component tested in browser
- [ ] Accessibility verified
- [ ] No console errors or warnings
- [ ] Code formatted with Prettier
- [ ] ESLint passes

### File Checklist

For a primitive component, you should have:

- [ ] `ComponentName.tsx` - Component implementation
- [ ] `componentname.css` - Component styles
- [ ] Updated `src/ui/primitives/index.ts`
- [ ] `ComponentName.figma.tsx` - Code Connect (optional)
- [ ] `ComponentName.stories.tsx` - Storybook story (optional)

### Documentation Checklist

- [ ] Props documented with JSDoc
- [ ] Usage examples provided
- [ ] Default values specified
- [ ] Complex behavior explained

---

## Quick Reference

### Component Template

```typescript
import { clsx } from "clsx";
import React, { ComponentPropsWithoutRef } from "react";
import "./component.css";

export type ComponentProps = ComponentPropsWithoutRef<"div"> & {
  variant?: "primary" | "secondary";
  size?: "small" | "medium";
};

export const Component = React.forwardRef<HTMLDivElement, ComponentProps>(
  function Component({ className, variant = "primary", size = "medium", ...props }, ref) {
    const classNames = clsx(
      className,
      "component",
      `component-variant-${variant}`,
      `component-size-${size}`
    );
    
    return <div className={classNames} ref={ref} {...props} />;
  }
);
```

### CSS Template

```css
.component {
  /* Use design tokens */
  background: var(--sds-color-background-default-default);
  padding: var(--sds-size-space-300);
  font: var(--sds-font-body-base);
}

.component-variant-primary {
  --component-background: var(--sds-color-background-brand-default);
}

.component-size-small {
  --component-padding: var(--sds-size-space-200);
}
```

### Import Aliases

```typescript
import { Component } from "primitives";      // Primitives
import { Flex, Section } from "layout";      // Layout
import { Hero } from "compositions";         // Compositions
import { useAuth } from "hooks";             // Hooks (data layer)
import { IconCheck } from "icons";           // Icons
import { placeholder } from "images";        // Images
import { AnchorOrButton } from "utils";      // Utils
```

---

## Getting Help

- Review existing components in [`src/ui/primitives/`](../src/ui/primitives/)
- Check [`docs/PROJECT_STANDARDS.md`](./PROJECT_STANDARDS.md) for conventions
- See [`docs/PROJECT_STRUCTURE.md`](./PROJECT_STRUCTURE.md) for architecture
- Consult [React Aria Components docs](https://react-spectrum.adobe.com/react-aria/)
- Review [Figma Code Connect docs](https://github.com/figma/code-connect)

---

## Summary

Creating a new component involves:

1. **Plan** - Understand requirements and choose component type
2. **Create** - Build component following established patterns
3. **Style** - Use CSS with design tokens
4. **Export** - Add to appropriate index.ts
5. **Connect** - Add Figma Code Connect (optional)
6. **Document** - Create Storybook story (optional)
7. **Test** - Verify functionality and accessibility
8. **Commit** - Follow conventional commit format

By following this guide, you'll create components that are consistent, maintainable, and well-integrated with the rest of the design system.