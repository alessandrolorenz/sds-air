# Zapay Project Setup Guide

Complete guide for setting up the Zapay Auto Assistance project with Figma design-to-code integration.

**Figma File:** APRESENTAÇÃO SEM PARAR  
**File Key:** `r8c1y2A3vdeNUGcc0ny9Dl`  
**Project Type:** Insurance/Auto Assistance Web Application  
**Language:** Portuguese (Brazil)

---

## Table of Contents

1. [Component Inventory](#component-inventory)
2. [Complete figma.config.json](#complete-figmaconfigjson)
3. [React Component Structure](#react-component-structure)
4. [Implementation Priority](#implementation-priority)
5. [Setup Checklist](#setup-checklist)
6. [Component Mapping Details](#component-mapping-details)

---

## Component Inventory

### Component Sets (10 total)

| Component | Node ID | Variants | Description |
|-----------|---------|----------|-------------|
| **Button (Primary)** | `1:60` | Type: Primary, Secondary, Icon<br>Size: XS, S, M, L, XL<br>State: Default, Hover, Disabled | Main action buttons |
| **Button (Secondary)** | `1:724` | Type: Primary, Secondary, Icon<br>Size: XS, S, M, L, XL<br>State: Default, Hover, Disabled | Alternative button set |
| **Select Menu** | `1:1466` | Multiple states | Dropdown selection component |
| **Text Field (Primary)** | `1:3380` | States and validation | Primary input field |
| **Text Field (Secondary)** | `1:3266` | States and validation | Alternative input field |
| **Radio Button** | `1:3510` | Selected/Unselected | Radio selection component |
| **Payment Method Icons** | `1:1644` | Visa, Mastercard, Hipercard, Elo, AMEX | Payment card brand icons |
| **NavBar** | `1:3205` | Navigation states | Top navigation component |
| **Footer** | `1:3417` | Layout variants | Footer component |
| **Spinner** | `1:3463` | Loading states | Loading indicator |
| **Dialog** | `1:3540` | Modal states | Modal dialog component |
| **TextWrapper** | `1:3490` | Text container | Text wrapping component |

### Individual Components (50+ icons and elements)

#### Navigation Icons
- `arrow-left` (1:1658), `arrow-right` (1:1660)
- `chevron-down` (1:1662), `chevron-left` (1:1664), `chevron-right` (1:1666), `chevron-up` (1:1668)

#### Action Icons
- `check` (1:1670), `x-close` (1:1672)
- `plus` (1:1674), `minus` (1:1676)
- `edit` (1:1678), `trash` (1:1680)

#### Business Icons
- `credit-card` (1:1682), `car` (1:1684), `motorcycle` (1:1686)
- `shield-check` (1:1688), `file-text` (1:1690)

#### Social Icons
- `facebook` (1:1692), `instagram` (1:1694), `whatsapp` (1:1696)

#### Logos
- `Zapay Logo` (1:9)
- `Logo Zapay` (1:3197)

#### UI Elements
- `SectionTitle` (1:1623)
- `SectionDivider` (1:1635)

---

## Complete figma.config.json

Create this file in your project root:

```json
{
  "$schema": "https://www.figma.com/community/plugin/731643711158201970/config-schema",
  "codeConnect": {
    "include": [
      "src/components/**/*.tsx",
      "src/ui/**/*.tsx"
    ],
    "importPaths": {
      "Button": "src/components/Button",
      "TextField": "src/components/TextField",
      "SelectMenu": "src/components/SelectMenu",
      "RadioButton": "src/components/RadioButton",
      "PaymentMethodIcon": "src/components/PaymentMethodIcon",
      "NavBar": "src/components/NavBar",
      "Footer": "src/components/Footer",
      "Dialog": "src/components/Dialog",
      "Spinner": "src/components/Spinner",
      "SectionTitle": "src/components/SectionTitle",
      "SectionDivider": "src/components/SectionDivider",
      "Icon": "src/components/Icon"
    },
    "documentUrlSubstitutions": {
      "FIGMA_BUTTON_PRIMARY": "https://www.figma.com/design/r8c1y2A3vdeNUGcc0ny9Dl?node-id=1-60",
      "FIGMA_BUTTON_SECONDARY": "https://www.figma.com/design/r8c1y2A3vdeNUGcc0ny9Dl?node-id=1-724",
      "FIGMA_SELECT_MENU": "https://www.figma.com/design/r8c1y2A3vdeNUGcc0ny9Dl?node-id=1-1466",
      "FIGMA_TEXT_FIELD_PRIMARY": "https://www.figma.com/design/r8c1y2A3vdeNUGcc0ny9Dl?node-id=1-3380",
      "FIGMA_TEXT_FIELD_SECONDARY": "https://www.figma.com/design/r8c1y2A3vdeNUGcc0ny9Dl?node-id=1-3266",
      "FIGMA_RADIO_BUTTON": "https://www.figma.com/design/r8c1y2A3vdeNUGcc0ny9Dl?node-id=1-3510",
      "FIGMA_PAYMENT_METHOD_ICONS": "https://www.figma.com/design/r8c1y2A3vdeNUGcc0ny9Dl?node-id=1-1644",
      "FIGMA_NAVBAR": "https://www.figma.com/design/r8c1y2A3vdeNUGcc0ny9Dl?node-id=1-3205",
      "FIGMA_FOOTER": "https://www.figma.com/design/r8c1y2A3vdeNUGcc0ny9Dl?node-id=1-3417",
      "FIGMA_SPINNER": "https://www.figma.com/design/r8c1y2A3vdeNUGcc0ny9Dl?node-id=1-3463",
      "FIGMA_DIALOG": "https://www.figma.com/design/r8c1y2A3vdeNUGcc0ny9Dl?node-id=1-3540",
      "FIGMA_TEXT_WRAPPER": "https://www.figma.com/design/r8c1y2A3vdeNUGcc0ny9Dl?node-id=1-3490",
      "FIGMA_SECTION_TITLE": "https://www.figma.com/design/r8c1y2A3vdeNUGcc0ny9Dl?node-id=1-1623",
      "FIGMA_SECTION_DIVIDER": "https://www.figma.com/design/r8c1y2A3vdeNUGcc0ny9Dl?node-id=1-1635",
      "FIGMA_LOGO_ZAPAY": "https://www.figma.com/design/r8c1y2A3vdeNUGcc0ny9Dl?node-id=1-9",
      "FIGMA_LOGO_ZAPAY_ALT": "https://www.figma.com/design/r8c1y2A3vdeNUGcc0ny9Dl?node-id=1-3197",
      "FIGMA_ICON_ARROW_LEFT": "https://www.figma.com/design/r8c1y2A3vdeNUGcc0ny9Dl?node-id=1-1658",
      "FIGMA_ICON_ARROW_RIGHT": "https://www.figma.com/design/r8c1y2A3vdeNUGcc0ny9Dl?node-id=1-1660",
      "FIGMA_ICON_CHEVRON_DOWN": "https://www.figma.com/design/r8c1y2A3vdeNUGcc0ny9Dl?node-id=1-1662",
      "FIGMA_ICON_CHEVRON_LEFT": "https://www.figma.com/design/r8c1y2A3vdeNUGcc0ny9Dl?node-id=1-1664",
      "FIGMA_ICON_CHEVRON_RIGHT": "https://www.figma.com/design/r8c1y2A3vdeNUGcc0ny9Dl?node-id=1-1666",
      "FIGMA_ICON_CHEVRON_UP": "https://www.figma.com/design/r8c1y2A3vdeNUGcc0ny9Dl?node-id=1-1668",
      "FIGMA_ICON_CHECK": "https://www.figma.com/design/r8c1y2A3vdeNUGcc0ny9Dl?node-id=1-1670",
      "FIGMA_ICON_X_CLOSE": "https://www.figma.com/design/r8c1y2A3vdeNUGcc0ny9Dl?node-id=1-1672",
      "FIGMA_ICON_PLUS": "https://www.figma.com/design/r8c1y2A3vdeNUGcc0ny9Dl?node-id=1-1674",
      "FIGMA_ICON_MINUS": "https://www.figma.com/design/r8c1y2A3vdeNUGcc0ny9Dl?node-id=1-1676",
      "FIGMA_ICON_EDIT": "https://www.figma.com/design/r8c1y2A3vdeNUGcc0ny9Dl?node-id=1-1678",
      "FIGMA_ICON_TRASH": "https://www.figma.com/design/r8c1y2A3vdeNUGcc0ny9Dl?node-id=1-1680",
      "FIGMA_ICON_CREDIT_CARD": "https://www.figma.com/design/r8c1y2A3vdeNUGcc0ny9Dl?node-id=1-1682",
      "FIGMA_ICON_CAR": "https://www.figma.com/design/r8c1y2A3vdeNUGcc0ny9Dl?node-id=1-1684",
      "FIGMA_ICON_MOTORCYCLE": "https://www.figma.com/design/r8c1y2A3vdeNUGcc0ny9Dl?node-id=1-1686",
      "FIGMA_ICON_SHIELD_CHECK": "https://www.figma.com/design/r8c1y2A3vdeNUGcc0ny9Dl?node-id=1-1688",
      "FIGMA_ICON_FILE_TEXT": "https://www.figma.com/design/r8c1y2A3vdeNUGcc0ny9Dl?node-id=1-1690",
      "FIGMA_ICON_FACEBOOK": "https://www.figma.com/design/r8c1y2A3vdeNUGcc0ny9Dl?node-id=1-1692",
      "FIGMA_ICON_INSTAGRAM": "https://www.figma.com/design/r8c1y2A3vdeNUGcc0ny9Dl?node-id=1-1694",
      "FIGMA_ICON_WHATSAPP": "https://www.figma.com/design/r8c1y2A3vdeNUGcc0ny9Dl?node-id=1-1696"
    }
  }
}
```

---

## React Component Structure

### Recommended Directory Structure

```
src/
├── components/
│   ├── Button/
│   │   ├── Button.tsx
│   │   ├── Button.figma.tsx
│   │   ├── Button.stories.tsx
│   │   └── Button.test.tsx
│   ├── TextField/
│   │   ├── TextField.tsx
│   │   ├── TextField.figma.tsx
│   │   ├── TextField.stories.tsx
│   │   └── TextField.test.tsx
│   ├── SelectMenu/
│   │   ├── SelectMenu.tsx
│   │   ├── SelectMenu.figma.tsx
│   │   └── index.ts
│   ├── RadioButton/
│   │   ├── RadioButton.tsx
│   │   ├── RadioButton.figma.tsx
│   │   └── index.ts
│   ├── PaymentMethodIcon/
│   │   ├── PaymentMethodIcon.tsx
│   │   ├── PaymentMethodIcon.figma.tsx
│   │   └── index.ts
│   ├── NavBar/
│   │   ├── NavBar.tsx
│   │   ├── NavBar.figma.tsx
│   │   └── index.ts
│   ├── Footer/
│   │   ├── Footer.tsx
│   │   ├── Footer.figma.tsx
│   │   └── index.ts
│   ├── Dialog/
│   │   ├── Dialog.tsx
│   │   ├── Dialog.figma.tsx
│   │   └── index.ts
│   ├── Spinner/
│   │   ├── Spinner.tsx
│   │   ├── Spinner.figma.tsx
│   │   └── index.ts
│   ├── Icon/
│   │   ├── Icon.tsx
│   │   ├── Icon.figma.tsx
│   │   ├── icons/
│   │   │   ├── ArrowLeft.tsx
│   │   │   ├── ArrowRight.tsx
│   │   │   ├── ChevronDown.tsx
│   │   │   └── ... (all icon components)
│   │   └── index.ts
│   └── Logo/
│       ├── Logo.tsx
│       ├── Logo.figma.tsx
│       └── index.ts
├── theme/
│   ├── tokens.json
│   └── theme.css
└── types/
    └── components.ts
```

---

## Implementation Priority

### Phase 1: Foundation (Week 1)
**Priority: Critical**

1. **Design Tokens Setup**
   - Extract color palette from Figma
   - Extract typography scale
   - Extract spacing system
   - Extract border radius values
   - Generate `tokens.json` using tokens script

2. **Icon System**
   - Generate all icon components using icons script
   - Create Icon wrapper component
   - Set up icon sizing system (16px, 20px, 24px)

3. **Logo Components**
   - Export Zapay Logo (primary)
   - Export Logo Zapay (alternative)
   - Create Logo component with variants

### Phase 2: Form Components (Week 2)
**Priority: High**

4. **Button Component**
   - Implement both button sets (Primary: 1:60, Secondary: 1:724)
   - Support all variants: Primary, Secondary, Icon
   - Support all sizes: XS, S, M, L, XL
   - Support all states: Default, Hover, Disabled
   - Add loading state with Spinner

5. **TextField Component**
   - Implement both variants (Primary: 1:3380, Secondary: 1:3266)
   - Add validation states (error, success)
   - Add helper text support
   - Add label and placeholder
   - Add icon support (prefix/suffix)

6. **SelectMenu Component**
   - Implement dropdown (1:1466)
   - Add search/filter capability
   - Add multi-select support
   - Add custom option rendering

7. **RadioButton Component**
   - Implement radio selection (1:3510)
   - Add group management
   - Add label support
   - Add disabled state

### Phase 3: Payment Components (Week 3)
**Priority: High**

8. **PaymentMethodIcon Component**
   - Implement card brand icons (1:1644)
   - Support: Visa, Mastercard, Hipercard, Elo, AMEX
   - Add auto-detection from card number
   - Add grayscale/disabled states

9. **Payment Form Integration**
   - Combine TextField + PaymentMethodIcon
   - Add card number validation
   - Add CVV field
   - Add expiry date field

### Phase 4: Layout Components (Week 4)
**Priority: Medium**

10. **NavBar Component**
    - Implement navigation (1:3205)
    - Add responsive behavior
    - Add mobile menu
    - Add user profile section

11. **Footer Component**
    - Implement footer (1:3417)
    - Add social media links
    - Add contact information
    - Add legal links

12. **Dialog Component**
    - Implement modal (1:3540)
    - Add overlay/backdrop
    - Add close button
    - Add keyboard navigation (ESC)
    - Add focus trap

### Phase 5: Feedback Components (Week 5)
**Priority: Medium**

13. **Spinner Component**
    - Implement loading indicator (1:3463)
    - Add size variants
    - Add color variants
    - Add overlay mode

14. **SectionTitle Component**
    - Implement section headers (1:1623)
    - Add hierarchy levels (h1-h6)
    - Add optional subtitle

15. **SectionDivider Component**
    - Implement dividers (1:1635)
    - Add spacing variants
    - Add color variants

### Phase 6: Advanced Features (Week 6)
**Priority: Low**

16. **TextWrapper Component**
    - Implement text container (1:3490)
    - Add text truncation
    - Add expand/collapse
    - Add copy-to-clipboard

17. **Accessibility Audit**
    - WCAG 2.1 AA compliance
    - Keyboard navigation
    - Screen reader support
    - Focus management

18. **Documentation**
    - Storybook stories for all components
    - Usage examples
    - API documentation
    - Migration guide

---

## Setup Checklist

### Prerequisites

- [ ] Node.js 18+ installed
- [ ] Git repository initialized
- [ ] Figma account with access to file `r8c1y2A3vdeNUGcc0ny9Dl`
- [ ] Figma Personal Access Token with required scopes

### Step 1: Project Initialization

```bash
# Create new project
mkdir zapay-design-system
cd zapay-design-system

# Initialize package.json
npm init -y

# Install dependencies
npm install react react-dom
npm install -D @types/react @types/react-dom typescript

# Install Figma tooling
npm install -D @figma/code-connect
```

### Step 2: Copy Scripts from Reference Project

```bash
# Copy entire scripts directory from sds-air project
cp -r /path/to/sds-air/scripts ./scripts

# Copy .env template
cp /path/to/sds-air/.env-rename ./.env
```

### Step 3: Configure Environment

Edit `.env` file:

```bash
# Required: Your Figma Personal Access Token
FIGMA_TOKEN=your_figma_token_here

# Required: Zapay Figma file key
FIGMA_FILE_KEY=r8c1y2A3vdeNUGcc0ny9Dl

# Optional: Icon generation settings
ICON_S3_WAIT_MS=2000
```

### Step 4: Configure Scripts

Edit `scripts/scripts.config.mjs`:

```javascript
export const CONFIG = {
  // Project identification
  PROJECT_NAME: 'Zapay Design System',
  PROJECT_NAMESPACE: 'com.zapay.ds',
  
  // Figma file configuration
  FIGMA_FILE_KEY: process.env.FIGMA_FILE_KEY || 'r8c1y2A3vdeNUGcc0ny9Dl',
  
  // Token generation
  TOKEN_WRITE_DIR: './src/theme',
  TOKEN_NAMESPACE: 'com.zapay.ds',
  
  // Icon generation
  ICON_OUTPUT_DIR: './src/components/Icon/icons',
  ICON_COMPONENT_DIR: './src/components/Icon',
  ICON_WIDTH: 24,
  ICON_SIZE_ENUM: 'IconSize',
  
  // Code Connect
  CODE_CONNECT_CONFIG: './figma.config.json'
};
```

### Step 5: Create figma.config.json

Create `figma.config.json` in project root using the complete configuration provided above.

### Step 6: Generate Design Tokens

```bash
# Run token generation script
node scripts/tokens/app.mjs

# Expected output:
# ✓ Tokens written to ./src/theme/tokens.json
# ✓ CSS variables written to ./src/theme/theme.css
```

### Step 7: Generate Icons

```bash
# Run icon generation script
node scripts/icons/app.mjs

# Expected output:
# ✓ Generated 30+ icon components in ./src/components/Icon/icons/
# ✓ Created Icon wrapper component
```

### Step 8: Set Up Code Connect

```bash
# Initialize Code Connect
npx figma connect init

# Link components (after implementing them)
npx figma connect publish
```

### Step 9: Verify Setup

- [ ] `src/theme/tokens.json` exists and contains design tokens
- [ ] `src/theme/theme.css` exists with CSS variables
- [ ] `src/components/Icon/icons/` contains icon components
- [ ] `figma.config.json` is properly configured
- [ ] All scripts run without errors

---

## Component Mapping Details

### Button Component Mapping

**Figma Component Sets:**
- Primary: `1:60`
- Secondary: `1:724`

**Props Interface:**

```typescript
interface ButtonProps {
  variant: 'primary' | 'secondary' | 'icon';
  size: 'xs' | 's' | 'm' | 'l' | 'xl';
  disabled?: boolean;
  loading?: boolean;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  onClick?: () => void;
  children: React.ReactNode;
}
```

**Figma Code Connect Example:**

```typescript
// Button.figma.tsx
import figma from '@figma/code-connect';
import { Button } from './Button';

figma.connect(
  Button,
  'FIGMA_BUTTON_PRIMARY',
  {
    props: {
      variant: figma.enum('Type', {
        Primary: 'primary',
        Secondary: 'secondary',
        Icon: 'icon'
      }),
      size: figma.enum('Size', {
        'Extra Small': 'xs',
        Small: 's',
        Medium: 'm',
        Large: 'l',
        'Extra Large': 'xl'
      }),
      disabled: figma.boolean('State', {
        true: 'Disabled',
        false: 'Default'
      })
    },
    example: ({ variant, size, disabled }) => (
      <Button variant={variant} size={size} disabled={disabled}>
        Click me
      </Button>
    )
  }
);
```

### TextField Component Mapping

**Figma Component Sets:**
- Primary: `1:3380`
- Secondary: `1:3266`

**Props Interface:**

```typescript
interface TextFieldProps {
  label?: string;
  placeholder?: string;
  helperText?: string;
  error?: boolean;
  errorMessage?: string;
  disabled?: boolean;
  required?: boolean;
  type?: 'text' | 'email' | 'password' | 'number';
  value: string;
  onChange: (value: string) => void;
  prefixIcon?: React.ReactNode;
  suffixIcon?: React.ReactNode;
}
```

### SelectMenu Component Mapping

**Figma Component Set:** `1:1466`

**Props Interface:**

```typescript
interface SelectMenuProps {
  label?: string;
  placeholder?: string;
  options: Array<{ value: string; label: string }>;
  value: string | string[];
  onChange: (value: string | string[]) => void;
  multiple?: boolean;
  searchable?: boolean;
  disabled?: boolean;
  error?: boolean;
  helperText?: string;
}
```

### PaymentMethodIcon Component Mapping

**Figma Component Set:** `1:1644`

**Props Interface:**

```typescript
type CardBrand = 'visa' | 'mastercard' | 'hipercard' | 'elo' | 'amex';

interface PaymentMethodIconProps {
  brand: CardBrand;
  size?: 'small' | 'medium' | 'large';
  grayscale?: boolean;
  className?: string;
}
```

**Auto-detection Helper:**

```typescript
function detectCardBrand(cardNumber: string): CardBrand | null {
  const patterns = {
    visa: /^4/,
    mastercard: /^5[1-5]/,
    amex: /^3[47]/,
    elo: /^(4011|4312|4389|4514|4576|5041|5066|5067|6277|6362|6363|6504|6505|6516)/,
    hipercard: /^(606282|3841)/
  };
  
  for (const [brand, pattern] of Object.entries(patterns)) {
    if (pattern.test(cardNumber.replace(/\s/g, ''))) {
      return brand as CardBrand;
    }
  }
  
  return null;
}
```

### Icon Component Mapping

**Individual Icons:** 30+ navigation, action, business, and social icons

**Props Interface:**

```typescript
interface IconProps {
  name: string;
  size?: 16 | 20 | 24 | 32;
  color?: string;
  className?: string;
}
```

**Usage Example:**

```typescript
import { Icon } from '@/components/Icon';

// Using specific icon
<Icon name="arrow-left" size={24} />
<Icon name="credit-card" size={20} color="var(--color-primary)" />
<Icon name="whatsapp" size={32} />
```

---

## Next Steps

1. **Review this guide** and confirm the component priorities align with your project needs
2. **Set up the development environment** following the Setup Checklist
3. **Generate design tokens and icons** using the provided scripts
4. **Start implementing components** following the Implementation Priority phases
5. **Set up Storybook** for component documentation and testing
6. **Implement Code Connect** to link React components back to Figma

---

## Additional Resources

- [Figma Code Connect Documentation](https://www.figma.com/developers/code-connect)
- [Design Tokens W3C Specification](https://design-tokens.github.io/community-group/format/)
- [React TypeScript Best Practices](https://react-typescript-cheatsheet.netlify.app/)
- [WCAG 2.1 Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)

---

## Support

For questions or issues with this setup:

1. Check the reference project documentation in `docs/SCRIPTS_NEW_PROJECT_BOOTSTRAP.md`
2. Review the portability analysis in `docs/SCRIPTS_PORTABILITY_ANALYSIS.md`
3. Verify your Figma token has the required scopes
4. Ensure all environment variables are properly configured

---

**Document Version:** 1.0  
**Last Updated:** 2026-03-25  
**Figma File Version:** Current as of analysis date