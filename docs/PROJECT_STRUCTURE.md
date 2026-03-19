# Project Structure and Relationships Documentation

## Table of Contents
1. [Overview](#overview)
2. [High-Level Architecture](#high-level-architecture)
3. [Directory Structure](#directory-structure)
4. [Component Hierarchy](#component-hierarchy)
5. [Data Flow Architecture](#data-flow-architecture)
6. [Module Dependencies](#module-dependencies)
7. [Integration Points](#integration-points)

---

## Overview

**Simple Design System (SDS)** is a comprehensive React-based design system that bridges Figma designs with production code using Figma's Code Connect. The project demonstrates best practices for creating a responsive web design system with full integration between design and development.

### Technology Stack
- **Framework**: React 18.2+ with TypeScript 5.0+
- **Build Tool**: Vite 6.3+
- **Component Library**: React Aria Components 1.10+
- **Styling**: CSS with CSS Variables (Design Tokens)
- **Documentation**: Storybook 8.6+
- **Design Integration**: Figma Code Connect 1.3+

---

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         APPLICATION LAYER                        │
│                          (App.tsx)                               │
└────────────────────────┬────────────────────────────────────────┘
                         │
        ┌────────────────┼────────────────┐
        │                │                │
        ▼                ▼                ▼
┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│   EXAMPLES   │  │  PROVIDERS   │  │ COMPOSITIONS │
│   LAYER      │  │   LAYER      │  │    LAYER     │
└──────┬───────┘  └──────┬───────┘  └──────┬───────┘
       │                 │                  │
       │                 │                  │
       └─────────────────┼──────────────────┘
                         │
                         ▼
        ┌────────────────────────────────────┐
        │      PRIMITIVES & LAYOUT LAYER     │
        │  (Atomic Components + Layouts)     │
        └────────────────┬───────────────────┘
                         │
                         ▼
        ┌────────────────────────────────────┐
        │         DESIGN TOKENS LAYER        │
        │    (CSS Variables from Figma)      │
        └────────────────────────────────────┘
```

### Architecture Layers

1. **Application Layer**: Entry point and main app composition
2. **Examples Layer**: Demo implementations showing component usage
3. **Providers Layer**: React Context providers for state management
4. **Compositions Layer**: Complex component arrangements (Heroes, Panels, etc.)
5. **Primitives & Layout Layer**: Atomic UI components and layout utilities
6. **Design Tokens Layer**: CSS variables generated from Figma

---

## Directory Structure

```
sds-air/
│
├── .cursor/                    # AI assistant configuration
├── .github/                    # GitHub workflows and templates
├── .storybook/                 # Storybook configuration
│
├── scripts/                    # Build and integration scripts
│   ├── component-metadata/     # Figma component metadata management
│   ├── dev-resources/          # Dev resources sync scripts
│   ├── icons/                  # Icon generation from Figma
│   └── tokens/                 # Design token generation from Figma
│
├── src/                        # Source code root
│   ├── data/                   # Data layer (state management)
│   │   ├── contexts/           # React Context definitions
│   │   ├── hooks/              # Custom React hooks
│   │   ├── providers/          # Context providers
│   │   ├── services/           # Business logic and API services
│   │   └── types/              # TypeScript type definitions
│   │
│   ├── examples/               # Example implementations
│   │   ├── Demo.tsx
│   │   ├── FAQs.tsx
│   │   ├── PanelSections.tsx
│   │   ├── PricingGrid.tsx
│   │   ├── ProductDetails.tsx
│   │   ├── ProductGrid.tsx
│   │   └── WelcomeHero.tsx
│   │
│   ├── figma/                  # Figma Code Connect definitions
│   │   ├── compositions/       # Code Connect for compositions
│   │   ├── icons/              # Code Connect for icons
│   │   └── primitives/         # Code Connect for primitives
│   │
│   ├── stories/                # Storybook stories
│   │   └── _welcome/           # Welcome/intro stories
│   │
│   ├── ui/                     # UI component library
│   │   ├── compositions/       # Complex component arrangements
│   │   │   └── Sections/       # Section compositions (Heroes, Panels)
│   │   │
│   │   ├── icons/              # Icon components (auto-generated)
│   │   │   ├── IconActivity.tsx
│   │   │   ├── IconAirplay.tsx
│   │   │   └── ... (100+ icons)
│   │   │
│   │   ├── images/             # Image assets
│   │   │   ├── index.ts
│   │   │   └── placeholder.svg
│   │   │
│   │   ├── layout/             # Layout components
│   │   │   ├── Flex/           # Flexbox layout component
│   │   │   ├── Grid/           # Grid layout component
│   │   │   └── Section/        # Section wrapper component
│   │   │
│   │   ├── primitives/         # Atomic UI components
│   │   │   ├── Accordion/
│   │   │   ├── Avatar/
│   │   │   ├── Button/
│   │   │   ├── Checkbox/
│   │   │   ├── Dialog/
│   │   │   ├── Input/
│   │   │   ├── Select/
│   │   │   ├── Textarea/
│   │   │   └── ... (28 primitives)
│   │   │
│   │   └── utils/              # Utility components and helpers
│   │
│   ├── App.tsx                 # Main application component
│   ├── main.tsx                # Application entry point
│   ├── index.css               # Global styles and imports
│   ├── theme.css               # Design tokens (auto-generated)
│   ├── reset.css               # CSS reset
│   ├── responsive.css          # Responsive utilities
│   └── icons.css               # Icon styles
│
├── figma.config.json           # Figma Code Connect configuration
├── package.json                # Dependencies and scripts
├── tsconfig.json               # TypeScript configuration
├── vite.config.ts              # Vite build configuration
└── .env                        # Environment variables (Figma API)
```

---

## Component Hierarchy

### Primitive Components Structure

Each primitive component follows a consistent directory structure:

```
ComponentName/
├── ComponentName.tsx           # Component implementation
├── componentname.css           # Component styles
└── index.ts                    # Re-export (optional)
```

### Component Dependency Graph

```mermaid
graph TD
    A[App.tsx] --> B[AllProviders]
    A --> C[Examples]
    A --> D[Compositions]
    
    B --> E[AuthProvider]
    B --> F[PricingProvider]
    B --> G[ProductsProvider]
    
    C --> H[WelcomeHero]
    C --> I[PanelSections]
    C --> J[PricingGrid]
    
    D --> K[Hero]
    D --> L[Panel]
    D --> M[Header]
    D --> N[Footer]
    
    H --> K
    H --> O[Primitives]
    H --> P[Layout]
    
    K --> P
    K --> O
    
    O --> Q[Button]
    O --> R[Input]
    O --> S[Text]
    O --> T[Form]
    
    P --> U[Flex]
    P --> V[Section]
    P --> W[Grid]
    
    Q --> X[React Aria Components]
    R --> X
    S --> X
```

### Composition Hierarchy

```
Compositions (High-level arrangements)
    ├── Heroes (Hero sections)
    │   ├── Uses: Section, Flex, Text, Button, Form
    │   └── Variants: Basic, Actions, Newsletter, Form, Image
    │
    ├── Panels (Content panels)
    │   ├── Uses: Section, Flex, Image, Text
    │   └── Variants: Image, ImageContent, ImageDouble
    │
    ├── Headers (Navigation headers)
    │   ├── Uses: Section, Navigation, Button, Logo
    │   └── Variants: Default, Auth
    │
    └── Footers (Page footers)
        ├── Uses: Section, Flex, Text, Link
        └── Variants: Default
```

---

## Data Flow Architecture

### State Management Pattern

```mermaid
graph LR
    A[Component] --> B[Custom Hook]
    B --> C[Context]
    C --> D[Provider]
    D --> E[Service]
    E --> F[API/Storage]
    
    F --> E
    E --> D
    D --> C
    C --> B
    B --> A
```

### Data Layer Structure

```
┌─────────────────────────────────────────────────────────┐
│                    COMPONENT LAYER                       │
│  (Uses hooks to access data)                            │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│                     HOOKS LAYER                          │
│  useAuth(), usePricing(), useProducts()                 │
│  (Provides typed access to contexts)                    │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│                   CONTEXT LAYER                          │
│  AuthContext, PricingContext, ProductsContext           │
│  (Defines context shape and default values)             │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│                   PROVIDER LAYER                         │
│  AuthProvider, PricingProvider, ProductsProvider        │
│  (Manages state and provides context values)            │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│                   SERVICE LAYER                          │
│  authService, pricingService, productsService           │
│  (Business logic, API calls, data transformation)       │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│                  EXTERNAL LAYER                          │
│  APIs, LocalStorage, External Services                  │
└─────────────────────────────────────────────────────────┘
```

### Example Data Flow: Authentication

```
1. User clicks login button
   └─> Component calls login() from useAuth()
       └─> Hook calls context method
           └─> Provider calls authService.login()
               └─> Service makes API call
                   └─> Service returns User object
                       └─> Provider updates state
                           └─> Context value changes
                               └─> Hook returns new value
                                   └─> Component re-renders
```

---

## Module Dependencies

### Import Path Aliases

Configured in [`tsconfig.json`](../tsconfig.json:18):

```typescript
{
  "baseUrl": "./src",
  "paths": {
    "data": ["./data"],
    "compositions": ["./ui/compositions"],
    "hooks": ["./ui/hooks"],
    "icons": ["./ui/icons"],
    "images": ["./ui/images"],
    "layout": ["./ui/layout"],
    "primitives": ["./ui/primitives"],
    "utils": ["./ui/utils"]
  }
}
```

### Dependency Flow

```
Examples
    ↓ imports
Compositions
    ↓ imports
Primitives + Layout
    ↓ imports
React Aria Components + Utils
    ↓ imports
React
```

### Key External Dependencies

1. **React Aria Components** - Accessible component primitives
   - Used by: All primitive components
   - Provides: Accessibility, keyboard navigation, ARIA attributes

2. **clsx** - Conditional className utility
   - Used by: All components with dynamic classes
   - Provides: Clean className composition

3. **Figma Code Connect** - Design-code integration
   - Used by: All `*.figma.tsx` files
   - Provides: Figma component mapping

---

## Integration Points

### Figma Integration

```mermaid
graph LR
    A[Figma Design File] --> B[Code Connect]
    A --> C[REST API]
    
    B --> D[figma.connect definitions]
    C --> E[Scripts]
    
    E --> F[Token Generation]
    E --> G[Icon Generation]
    E --> H[Dev Resources]
    
    F --> I[theme.css]
    G --> J[Icon Components]
    H --> K[Component Metadata]
    
    D --> L[VS Code Dev Mode]
    I --> M[Application]
    J --> M
```

### Code Connect Flow

```
Figma Component
    ↓ (linked via node-id)
Code Connect Definition (*.figma.tsx)
    ↓ (maps to)
React Component (*.tsx)
    ↓ (uses)
Design Tokens (theme.css)
```

### Build Process

```mermaid
graph TD
    A[Source Code] --> B[TypeScript Compiler]
    C[CSS Files] --> D[Vite Bundler]
    E[Design Tokens] --> D
    
    B --> D
    D --> F[Production Build]
    
    G[Storybook Config] --> H[Storybook Builder]
    A --> H
    H --> I[Storybook Build]
    
    F --> J[dist/]
    I --> K[dist/storybook/]
```

### Script Integration Points

1. **Token Generation** (`scripts/tokens/`)
   - Input: Figma Variables & Styles API
   - Output: [`src/theme.css`](../src/theme.css:1)
   - Trigger: `npm run script:tokens:rest`

2. **Icon Generation** (`scripts/icons/`)
   - Input: Figma Components API
   - Output: [`src/ui/icons/*.tsx`](../src/ui/icons/)
   - Trigger: `npm run script:icons:rest`

3. **Dev Resources** (`scripts/dev-resources/`)
   - Input: Component metadata
   - Output: Figma Dev Resources
   - Trigger: `npm run script:dev-resources`

---

## Component Relationships

### Primitive → Composition Relationships

```
Button
    ├─> Used in: ButtonGroup
    ├─> Used in: Hero (Actions variant)
    ├─> Used in: Header
    ├─> Used in: Forms
    └─> Used in: Examples

Input
    ├─> Used in: InputField
    ├─> Used in: Forms
    └─> Used in: Examples

Text
    ├─> Used in: TextContentTitle
    ├─> Used in: Hero
    ├─> Used in: Panel
    └─> Used in: All text-heavy components

Section
    ├─> Used in: Hero
    ├─> Used in: Panel
    ├─> Used in: Header
    ├─> Used in: Footer
    └─> Used in: All page sections

Flex
    ├─> Used in: Hero
    ├─> Used in: Panel
    ├─> Used in: ButtonGroup
    └─> Used in: Most layout scenarios
```

### Data Provider Relationships

```
AllProviders
    ├─> AuthProvider
    │   ├─> Provides: user, login, logout
    │   └─> Used by: Header, Examples
    │
    ├─> PricingProvider
    │   ├─> Provides: plans, selectedPlan
    │   └─> Used by: PricingGrid
    │
    └─> ProductsProvider
        ├─> Provides: products, categories
        └─> Used by: ProductGrid, ProductDetails
```

---

## File Naming Conventions

### Component Files
- **Component**: `ComponentName.tsx` (PascalCase)
- **Styles**: `componentname.css` (lowercase)
- **Types**: Defined in component file or `types/`
- **Index**: `index.ts` (barrel exports)

### Figma Files
- **Code Connect**: `ComponentName.figma.tsx`
- **Stories**: `ComponentName.stories.tsx`

### Utility Files
- **Hooks**: `useHookName.ts`
- **Services**: `serviceName.ts`
- **Contexts**: `ContextName.tsx`
- **Providers**: `ProviderName.tsx`

---

## Summary

The SDS project follows a layered architecture with clear separation of concerns:

1. **Design Tokens** provide the foundation (colors, spacing, typography)
2. **Primitives** build on tokens to create atomic components
3. **Layout** components provide structure and positioning
4. **Compositions** combine primitives and layouts into complex patterns
5. **Examples** demonstrate real-world usage
6. **Data Layer** manages application state independently
7. **Figma Integration** keeps design and code in sync

This architecture enables:
- **Scalability**: Easy to add new components following established patterns
- **Maintainability**: Clear structure and consistent conventions
- **Reusability**: Components are composable and context-independent
- **Design-Dev Sync**: Figma Code Connect keeps documentation current
- **Type Safety**: Full TypeScript coverage with strict mode