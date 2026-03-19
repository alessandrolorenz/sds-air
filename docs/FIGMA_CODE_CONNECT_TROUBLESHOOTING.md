# Figma Code Connect Troubleshooting Guide

This document outlines common issues encountered during Figma Code Connect setup and their solutions to prevent future errors.

## Table of Contents

1. [Node ID Format Issues](#node-id-format-issues)
2. [Property Mapping Validation Errors](#property-mapping-validation-errors)
3. [URL Substitution Configuration](#url-substitution-configuration)
4. [Best Practices](#best-practices)

---

## Node ID Format Issues

### Problem

Figma node IDs extracted from the Figma API use colons (`:`) as separators, but Figma URLs require hyphens (`-`).

**Example:**
- **API Format**: `4309:7636`
- **URL Format**: `4309-7636`

### Solution

Always convert colons to hyphens when adding node IDs to [`figma.config.json`](../figma.config.json:1):

```json
{
  "documentUrlSubstitutions": {
    "<FIGMA_CHAT_INPUT>": "https://www.figma.com/design/vN5l6BaWYLf9EyMbuSLuu9/Simple-Design-System---AI?node-id=4309-7636"
  }
}
```

### Prevention

- When extracting node IDs from Figma, immediately convert `:` to `-`
- Verify the URL format matches the Figma design URL structure
- Test the URL in a browser before adding to config

---

## Property Mapping Validation Errors

### Problem

Attempting to map Figma properties that don't exist in the Figma component causes validation errors.

**Common Error Pattern:**
```tsx
figma.connect(ChatInput, "<FIGMA_CHAT_INPUT>", {
  props: {
    placeholder: figma.string("Placeholder"),  // ❌ "Placeholder" doesn't exist
    value: figma.string("Value"),              // ❌ "Value" doesn't exist
  },
  example: ({ placeholder, value }) => (
    <ChatInput placeholder={placeholder} value={value} />
  ),
});
```

**Error Message:**
```
Property "Placeholder" not found in Figma component
Property "Value" not found in Figma component
```

### Root Cause

The Figma component (node 4309-7636) is a **component set with variants** (State: Default/Active), not a component with dynamic text properties. Static components don't have mappable properties like "Placeholder" or "Value".

### Solution

For static components or component sets with only variants, provide only an example without property mappings:

```tsx
figma.connect(ChatInput, "<FIGMA_CHAT_INPUT>", {
  example: () => (
    <ChatInput
      placeholder="Type your message..."
      value=""
      onChange={() => {}}
      onSubmit={() => {}}
      onImageUpload={() => {}}
      onCodeInsert={() => {}}
      onVoiceInput={() => {}}
    />
  ),
});
```

### How to Identify Component Type

1. **Open the Figma component** in the design file
2. **Check the properties panel**:
   - If you see text fields, boolean toggles, or instance swaps → Use `props` mapping
   - If you only see variants (State, Size, etc.) → Use example only
3. **Use Figma Dev Mode** to inspect available properties

### Prevention

Before creating a `.figma.tsx` file:

1. **Inspect the Figma component** to identify available properties
2. **Use the Figma API** or MCP server to extract component metadata
3. **Only map properties that actually exist** in Figma
4. **Test validation** before committing

---

## URL Substitution Configuration

### Problem

Inconsistent URL patterns or missing substitution variables cause connection failures.

### Solution

Follow the established pattern in [`figma.config.json`](../figma.config.json:1):

```json
{
  "documentUrlSubstitutions": {
    "<FIGMA_COMPONENT_NAME>": "https://www.figma.com/design/FILE_KEY?node-id=NODE-ID"
  }
}
```

**Key Requirements:**
- Use descriptive, uppercase variable names with underscores
- Include the full URL with protocol (`https://`)
- Use the correct node ID format (hyphens, not colons)
- Match the file key from the Figma design URL

### Example

For the ChatInput component:

```json
"<FIGMA_CHAT_INPUT>": "https://www.figma.com/design/vN5l6BaWYLf9EyMbuSLuu9/Simple-Design-System---AI?node-id=4309-7636"
```

Then reference it in the `.figma.tsx` file:

```tsx
figma.connect(ChatInput, "<FIGMA_CHAT_INPUT>", {
  // configuration
});
```

---

## Best Practices

### 1. Component Analysis Workflow

Before creating a Code Connect file:

```
1. Extract component metadata from Figma
   ├─ Node ID (convert : to -)
   ├─ Component name
   ├─ Available properties
   └─ Component type (static/dynamic)

2. Verify component structure
   ├─ Is it a component set?
   ├─ What variants exist?
   └─ What properties are mappable?

3. Create Code Connect file
   ├─ Add URL substitution to figma.config.json
   ├─ Create .figma.tsx with correct mappings
   └─ Validate before committing
```

### 2. Property Mapping Guidelines

| Component Type | Use Props Mapping | Example Only |
|---------------|-------------------|--------------|
| Static component | ❌ | ✅ |
| Component set (variants only) | ❌ | ✅ |
| Component with text properties | ✅ | ✅ |
| Component with boolean properties | ✅ | ✅ |
| Component with instance swap | ✅ | ✅ |

### 3. Validation Checklist

Before publishing Code Connect:

- [ ] Node ID uses hyphens, not colons
- [ ] URL substitution added to `figma.config.json`
- [ ] Substitution variable follows naming convention
- [ ] Only existing Figma properties are mapped
- [ ] Example code is valid and runnable
- [ ] File imports use correct path aliases
- [ ] Validation passes: `npx figma connect publish --dry-run`

### 4. Testing Strategy

```bash
# 1. Dry run to check for errors
npx figma connect publish --dry-run

# 2. Check specific file
npx figma connect parse src/figma/compositions/ChatInput.figma.tsx

# 3. Validate configuration
npx figma connect validate
```

### 5. Common Pitfalls to Avoid

❌ **Don't:**
- Map properties that don't exist in Figma
- Use colon-separated node IDs in URLs
- Create mappings for static components
- Forget to add URL substitution to config
- Use inconsistent naming conventions

✅ **Do:**
- Verify component structure before mapping
- Convert node IDs to hyphen format
- Use example-only for static components
- Follow established naming patterns
- Test validation before committing

---

## Quick Reference

### Node ID Conversion

```javascript
// Convert API format to URL format
const apiNodeId = "4309:7636";
const urlNodeId = apiNodeId.replace(/:/g, "-"); // "4309-7636"
```

### Component Type Detection

```typescript
// Has mappable properties
figma.connect(Component, "<FIGMA_VAR>", {
  props: {
    text: figma.string("Text Property"),
    visible: figma.boolean("Visible"),
  },
  example: ({ text, visible }) => <Component text={text} visible={visible} />
});

// Static or variant-only
figma.connect(Component, "<FIGMA_VAR>", {
  example: () => <Component text="Example" visible={true} />
});
```

---

## Related Documentation

- [Figma Code Connect Official Docs](https://www.figma.com/developers/code-connect)
- [Component Creation Guide](./COMPONENT_CREATION_GUIDE.md)
- [Project Standards](./PROJECT_STANDARDS.md)

---

## Changelog

| Date | Issue | Fix | Contributor |
|------|-------|-----|-------------|
| 2026-03-16 | Node ID format error | Convert colons to hyphens | AI Cockpit |
| 2026-03-16 | Property mapping validation | Remove non-existent property mappings | AI Cockpit |
| 2026-03-16 | URL substitution setup | Add ChatInput to figma.config.json | AI Cockpit |

---

## Support

If you encounter issues not covered in this guide:

1. Check the [Figma Code Connect documentation](https://www.figma.com/developers/code-connect)
2. Validate your configuration: `npx figma connect validate`
3. Review existing working examples in [`src/figma/`](../src/figma/)
4. Open an issue with validation error details