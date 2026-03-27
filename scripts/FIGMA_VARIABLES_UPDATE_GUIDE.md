# Figma Variables Update Guide

## Overview

This guide explains how to update design tokens (variables) from your Figma file into the codebase using the automated scripts pipeline.

## Quick Start

To update all variables from Figma and regenerate CSS:

```bash
npm run script:tokens:rest
```

This command:
1. ✅ Fetches all variable collections from Figma REST API
2. ✅ Processes color, size, and typography tokens
3. ✅ Generates CSS custom properties in `src/theme.css`
4. ✅ Handles light/dark color schemes automatically
5. ✅ Converts pixel values to rem units

## Prerequisites

### 1. Environment Configuration

Ensure your `.env` file exists with valid credentials:

```env
FIGMA_ACCESS_TOKEN=your_figma_personal_access_token
FIGMA_FILE_KEY=Bd8jkoiKWDlWyHU61tUugI
```

**To create a Figma Personal Access Token:**
1. Go to https://figma.com/settings
2. Scroll to "Personal access tokens"
3. Click "Create new token"
4. Enable required scopes:
   - ✅ File content (read)
   - ✅ Variables (read)
5. Copy the token to your `.env` file

### 2. Figma File Structure

Your Figma file must have variable collections organized as:
- `color_primitives` - Base color palette
- `color` - Semantic color tokens with light/dark modes
- `size` - Spacing, radius, and sizing tokens
- `typography_primitives` - Font families, weights, scales
- `typography` - Semantic typography tokens

## Commands

### Primary Commands

| Command | Description | When to Use |
|---------|-------------|-------------|
| `npm run script:tokens:rest` | Fetch from Figma API + generate CSS | After updating variables in Figma |
| `npm run script:tokens` | Process cached JSON files only | When API is unavailable or testing |

### Direct Node Command (Windows Compatible)

```bash
node --env-file=.env scripts/tokens/app.mjs
```

This is the recommended command for Windows environments where shell-specific syntax may cause issues.

## Output

### Generated Files

1. **`src/theme.css`** (536 lines)
   - Complete CSS custom properties
   - Light mode defaults in `:root`
   - Dark mode in `@media (prefers-color-scheme: dark)`
   - All variable collections processed

2. **`scripts/tokens/tokens.json`**
   - Raw W3C Design Token format
   - Cached for offline processing
   - Used as intermediate format

3. **`scripts/tokens/styles.json`**
   - Figma text and effect styles
   - Converted to CSS font and shadow properties

4. **`scripts/tokens/tokenVariableSyntaxAndDescriptionSnippet.js`**
   - JavaScript snippet for Figma console
   - Updates variable code syntax in Figma
   - Syncs descriptions back to Figma

## Configuration

All token processing is configured in [`scripts/scripts.config.mjs`](../scripts/scripts.config.mjs):

```javascript
tokens: {
  outputDir: "../../src",
  tokenNamespace: "com.figma.sds",
  cssTokenPrefix: "sds-",
  convertToRem: true,
  collections: {
    color_primitives: { /* ... */ },
    color: { /* ... */ },
    size: { /* ... */ },
    typography_primitives: { /* ... */ },
    typography: { /* ... */ }
  }
}
```

### Key Settings

- **`cssTokenPrefix`**: `sds-` - All CSS variables start with `--sds-`
- **`convertToRem`**: `true` - Pixel values divided by 16
- **`tokenNamespace`**: `com.figma.sds` - W3C token extension namespace

## Variable Naming Convention

Figma variables are transformed to CSS custom properties:

| Figma Variable | CSS Custom Property |
|----------------|---------------------|
| `Color/Background/Brand/Default` | `--sds-color-background-brand-default` |
| `Size/Space/400` | `--sds-size-space-400` |
| `Typography/Body/Size/Medium` | `--sds-typography-body-size-medium` |

## Color Schemes

The system supports automatic light/dark mode switching:

### Light Mode (Default)
```css
:root {
  --sds-color-background-default-default: var(--sds-color-white-1000);
  --sds-color-text-default-default: var(--sds-color-gray-900);
}
```

### Dark Mode (Auto-detected)
```css
@media (prefers-color-scheme: dark) {
  :root {
    --sds-color-background-default-default: var(--sds-color-gray-900);
    --sds-color-text-default-default: var(--sds-color-white-1000);
  }
}
```

## Troubleshooting

### Error: "FIGMA_ACCESS_TOKEN environment variable is not set"

**Solution:** Create `.env` file from `.env-rename` template:
```bash
cp .env-rename .env
# Edit .env and add your token
```

### Error: "The system cannot find the path specified"

**Solution:** Use the direct node command instead of npm script:
```bash
node --env-file=.env scripts/tokens/app.mjs
```

### Variables not updating in Figma

**Solution:** Run the generated snippet in Figma console:
1. Open your Figma file
2. Open DevTools (Ctrl+Alt+I / Cmd+Option+I)
3. Copy contents of `scripts/tokens/tokenVariableSyntaxAndDescriptionSnippet.js`
4. Paste in console and press Enter
5. This syncs CSS variable names back to Figma's "Code Syntax" field

## Comparison: Scripts vs Figma MCP

| Feature | Scripts Approach | Figma MCP |
|---------|------------------|-----------|
| **Token Extraction** | ✅ Full pipeline | ❌ Not designed for this |
| **CSS Generation** | ✅ Automatic | ❌ Manual required |
| **Color Schemes** | ✅ Light/dark auto | ❌ Manual |
| **Batch Processing** | ✅ All collections | ❌ One at a time |
| **Offline Mode** | ✅ Via cached JSON | ❌ Requires connection |
| **Production Ready** | ✅ Yes | ⚠️ Experimental |

**Recommendation:** Use the scripts approach for token updates. Figma MCP is better suited for Code Connect workflows and component documentation.

## Integration with Development

After updating tokens, the CSS is immediately available:

```tsx
// React component using tokens
import './theme.css';

function Button() {
  return (
    <button style={{
      backgroundColor: 'var(--sds-color-background-brand-default)',
      color: 'var(--sds-color-text-brand-on-brand)',
      padding: 'var(--sds-size-space-400)',
      borderRadius: 'var(--sds-size-radius-100)'
    }}>
      Click me
    </button>
  );
}
```

## Workflow Summary

```mermaid
graph LR
    A[Update Variables in Figma] --> B[Run npm run script:tokens:rest]
    B --> C[Fetch from Figma API]
    C --> D[Process Collections]
    D --> E[Generate src/theme.css]
    E --> F[Use in Components]
    F --> G[Deploy]
```

## Related Documentation

- [Scripts Pipeline Overview](./SCRIPTS_PIPELINE.md)
- [Scripts Configuration](../scripts/scripts.config.mjs)
- [Token Processing Logic](../scripts/tokens/app.mjs)
- [Figma REST API Integration](../scripts/tokens/fromFigma.mjs)

## Support

For issues or questions:
1. Check [SCRIPTS_PIPELINE.md](./SCRIPTS_PIPELINE.md) for trigger map
2. Review [scripts.config.mjs](../scripts/scripts.config.mjs) for configuration
3. Verify `.env` file has correct credentials
4. Ensure Figma file structure matches expected collections