# Code Connect Testing Guide

**Date:** 2026-03-19  
**Version:** 1.0  
**Requirement:** Figma Organization or Enterprise plan

---

## Overview

This guide provides step-by-step instructions for testing the Phase 3 Code Connect tools. Code Connect enables you to link Figma components to production code examples, which then appear in Figma Dev Mode.

## Prerequisites

### 1. Figma Account Requirements
- ✅ Organization or Enterprise plan
- ✅ Personal Access Token with write permissions
- ✅ A Figma file with published components

### 2. Environment Setup

Ensure your MCP server is configured with your Figma credentials:

```bash
# In your .env file or environment
FIGMA_API_KEY=your_personal_access_token_here
```

### 3. Build the Project

```bash
cd Figma-Context-MCP-Extension
pnpm install
pnpm run build
```

---

## Test Preparation

### Step 1: Prepare a Test Figma File

1. **Create or open a Figma file** in your Enterprise workspace
2. **Create a simple component** (e.g., a Button)
3. **Publish the component** (Right-click → Publish component)
4. **Copy the file key** from the URL:
   ```
   https://www.figma.com/file/ABC123xyz/MyFile
                              ^^^^^^^^^ 
                              This is your file key
   ```

### Step 2: Get Component Node IDs

You can get node IDs in two ways:

**Option A: From Figma UI**
1. Select the component in Figma
2. Right-click → Copy/Paste → Copy link
3. Extract node ID from URL:
   ```
   https://www.figma.com/file/ABC123xyz/MyFile?node-id=1-234
                                                        ^^^^^
                                                        Node ID (use 1:234 format)
   ```

**Option B: Using the MCP tool**
```bash
# Use get_code_connect_suggestions to list all components
# This will show node IDs for all published components
```

---

## Testing Workflow

### Test 1: Verify Enterprise Access

**Tool:** `whoami`

**Purpose:** Confirm authentication and check account details

**Test Command:**
```json
{
  "tool": "whoami"
}
```

**Expected Result:**
```yaml
id: "123456789"
email: "your.email@company.com"
handle: "Your Name"
img_url: "https://..."
```

**✅ Success Criteria:**
- Returns your user information
- No authentication errors

---

### Test 2: Find Unmapped Components

**Tool:** `get_code_connect_suggestions`

**Purpose:** Discover which components don't have Code Connect mappings yet

**Test Command:**
```json
{
  "tool": "get_code_connect_suggestions",
  "fileKey": "YOUR_FILE_KEY"
}
```

**Expected Result:**
```markdown
# Code Connect Suggestions

Found 3 component(s) without Code Connect mappings:

## 1. Button
- **Node ID**: `1:234`
- **Figma URL**: https://www.figma.com/file/ABC123xyz/MyFile?node-id=1-234
- **Containing Frame**: Components
- **Thumbnail**: https://...

## 2. Input
...
```

**✅ Success Criteria:**
- Lists all published components without mappings
- Shows node IDs, names, and Figma URLs
- No Enterprise plan errors

**❌ Common Issues:**
- **"No published components found"** → Ensure components are published in Figma
- **"Enterprise plan required"** → Verify your account has Enterprise access
- **403 Forbidden** → Check your access token has correct permissions

---

### Test 3: Upload a Single Mapping

**Tool:** `add_code_connect_map`

**Purpose:** Create a code-to-design mapping for one component

**Test Command:**
```json
{
  "tool": "add_code_connect_map",
  "fileKey": "YOUR_FILE_KEY",
  "nodeId": "1:234",
  "component": "Button",
  "template": "<Button variant=\"primary\" size=\"medium\">\n  Click me\n</Button>",
  "language": "tsx",
  "label": "React",
  "links": [
    {
      "name": "Storybook",
      "url": "https://storybook.example.com/?path=/story/button"
    }
  ]
}
```

**Expected Result:**
```markdown
# Code Connect Upload Results

Uploaded 1 mapping(s) to Figma file `YOUR_FILE_KEY`

## ✅ Successfully Uploaded

1. **Button** (React)
   - Node: `1:234`
   - URL: https://www.figma.com/file/...

---

## Next Steps

1. Open the Figma file in Dev Mode to see your code examples
2. Verify that the mappings display correctly
3. Use `get_code_connect_suggestions` to find more components to map

**Tip**: Your code examples are now visible in Figma Dev Mode!
```

**✅ Success Criteria:**
- Upload succeeds with no errors
- Returns success confirmation
- Provides Figma URL to verify

**❌ Common Issues:**
- **"Node ID not found"** → Verify the node ID is correct (use colon format: `1:234`)
- **"Component not published"** → Publish the component in Figma first
- **"Invalid template"** → Check template syntax is valid for the specified language

---

### Test 4: Verify in Figma Dev Mode

**Manual Verification:**

1. **Open your Figma file**
2. **Switch to Dev Mode** (top-right toggle)
3. **Select the mapped component**
4. **Check the Code panel** (right sidebar)

**Expected Result:**
- Your code example appears in the Code panel
- Label shows "React" (or your specified label)
- Template code is displayed with syntax highlighting
- Links appear below the code (if provided)

**✅ Success Criteria:**
- Code example is visible
- Syntax highlighting works
- Links are clickable

**📸 Screenshot Checklist:**
- [ ] Component selected in canvas
- [ ] Dev Mode enabled
- [ ] Code panel showing your template
- [ ] Label displaying correctly

---

### Test 5: Upload Multiple Mappings

**Tool:** `send_code_connect_mappings`

**Purpose:** Upload several mappings at once (more efficient)

**Test Command:**
```json
{
  "tool": "send_code_connect_mappings",
  "fileKey": "YOUR_FILE_KEY",
  "mappings": [
    {
      "nodeId": "1:234",
      "component": "Button",
      "template": "<Button variant=\"primary\">\n  Primary\n</Button>",
      "language": "tsx",
      "label": "React",
      "variant": {
        "Type": "Primary"
      }
    },
    {
      "nodeId": "1:234",
      "component": "Button",
      "template": "<Button variant=\"secondary\">\n  Secondary\n</Button>",
      "language": "tsx",
      "label": "React",
      "variant": {
        "Type": "Secondary"
      }
    },
    {
      "nodeId": "1:235",
      "component": "Input",
      "template": "<Input placeholder=\"Enter text\" />",
      "language": "tsx",
      "label": "React"
    }
  ]
}
```

**Expected Result:**
```markdown
# Code Connect Upload Results

Uploaded 3 mapping(s) to Figma file `YOUR_FILE_KEY`

## ✅ Successfully Uploaded

1. **Button** (React)
   - Node: `1:234`
   - URL: https://...

2. **Button** (React)
   - Node: `1:234`
   - URL: https://...

3. **Input** (React)
   - Node: `1:235`
   - URL: https://...
```

**✅ Success Criteria:**
- All mappings upload successfully
- Variant filtering works (different examples for different variants)
- Batch upload is faster than individual uploads

---

### Test 6: Retrieve Existing Mappings

**Tool:** `get_code_connect_map`

**Purpose:** Read back the mappings you've uploaded

**Test Command:**
```json
{
  "tool": "get_code_connect_map",
  "fileKey": "YOUR_FILE_KEY"
}
```

**Expected Result (if endpoint available):**
```markdown
# Code Connect Mappings

Found 3 Code Connect mapping(s) for this file:

## 1. Button
- **Figma URL**: https://...
- **Label**: React
- **Language**: tsx
- **Variant Filter**: {"Type": "Primary"}

**Template**:
```tsx
<Button variant="primary">
  Primary
</Button>
```

## 2. Button
...
```

**Expected Result (if endpoint unavailable):**
```markdown
# Code Connect Mappings - Endpoint Not Available

The Code Connect read endpoint is not publicly available or returned an error.

## Alternative Methods

1. **View in Figma**: Open the file in Figma Dev Mode to see mappings
2. **Use Figma CLI**: Run `figma connect parse` to see local mappings
3. **Check source files**: Review your `.figma.tsx` or `.figma.ts` files
```

**✅ Success Criteria:**
- Either returns mappings OR provides helpful guidance
- No crashes or unhandled errors
- Clear messaging about endpoint availability

**⚠️ Note:** This endpoint may not be publicly available. The tool handles this gracefully.

---

## Advanced Testing

### Test 7: Variant-Specific Mappings

Test that variant filtering works correctly:

```json
{
  "tool": "add_code_connect_map",
  "fileKey": "YOUR_FILE_KEY",
  "nodeId": "1:234",
  "component": "Button",
  "template": "<Button size=\"large\" variant=\"primary\">\n  Large Primary\n</Button>",
  "language": "tsx",
  "label": "React",
  "variant": {
    "Size": "Large",
    "Type": "Primary"
  }
}
```

**Verification:**
1. In Figma Dev Mode, select the Button component
2. Change variant to "Size: Large, Type: Primary"
3. Verify the correct code example appears

---

### Test 8: Prop Mappings

Test dynamic prop mapping:

```json
{
  "tool": "add_code_connect_map",
  "fileKey": "YOUR_FILE_KEY",
  "nodeId": "1:236",
  "component": "Card",
  "template": "<Card title={title} description={description} />",
  "language": "tsx",
  "label": "React",
  "props": {
    "title": "figma.string('Title')",
    "description": "figma.string('Description')"
  }
}
```

**Note:** Prop mapping syntax follows `@figma/code-connect` conventions.

---

### Test 9: Documentation Links

Test that links appear correctly:

```json
{
  "tool": "add_code_connect_map",
  "fileKey": "YOUR_FILE_KEY",
  "nodeId": "1:234",
  "component": "Button",
  "template": "<Button>Click me</Button>",
  "language": "tsx",
  "label": "React",
  "links": [
    {
      "name": "Storybook",
      "url": "https://storybook.example.com/?path=/story/button"
    },
    {
      "name": "Documentation",
      "url": "https://docs.example.com/components/button"
    },
    {
      "name": "GitHub",
      "url": "https://github.com/example/repo/blob/main/src/Button.tsx"
    }
  ]
}
```

**Verification:**
- Links appear below code in Dev Mode
- Links are clickable
- Links open in new tab

---

## Error Scenarios

### Test 10: Non-Enterprise Account

**Purpose:** Verify graceful error handling for non-Enterprise accounts

**Expected Error:**
```
Code Connect requires a Figma Organization or Enterprise plan.
Your current plan: Professional.
Learn more: https://www.figma.com/pricing
```

---

### Test 11: Invalid Node ID

**Test Command:**
```json
{
  "tool": "add_code_connect_map",
  "fileKey": "YOUR_FILE_KEY",
  "nodeId": "999:999",
  "component": "NonExistent",
  "template": "<div />",
  "language": "tsx",
  "label": "React"
}
```

**Expected Error:**
```
Failed to upload Code Connect mappings: ...

Common issues:
- Ensure you have Organization or Enterprise plan
- Verify the file key is correct
- Check that node IDs exist in the file
- Ensure components are published
- Verify your Figma access token has write permissions
```

---

## Troubleshooting

### Issue: "Enterprise plan required" error

**Solutions:**
1. Verify your Figma account has Enterprise access
2. Check you're using the correct workspace
3. Ensure your access token is from an Enterprise workspace

### Issue: "Component not found"

**Solutions:**
1. Verify the node ID format (use colon: `1:234`, not hyphen: `1-234`)
2. Ensure the component is published
3. Check the file key is correct
4. Use `get_code_connect_suggestions` to get correct node IDs

### Issue: Mapping doesn't appear in Figma

**Solutions:**
1. Refresh Figma (Cmd/Ctrl + R)
2. Toggle Dev Mode off and on
3. Check you're viewing the correct component
4. Verify upload succeeded (check response)

### Issue: "Read endpoint not available"

**Expected Behavior:**
- `get_code_connect_map` may not work if endpoint is private
- This is normal and documented
- Use Figma UI to view mappings instead

---

## Test Results Template

Use this template to document your test results:

```markdown
# Code Connect Test Results

**Date:** YYYY-MM-DD
**Tester:** Your Name
**Figma Account:** Organization/Enterprise
**File Key:** YOUR_FILE_KEY

## Test Results

| Test | Tool | Status | Notes |
|------|------|--------|-------|
| 1 | whoami | ✅ Pass | |
| 2 | get_code_connect_suggestions | ✅ Pass | Found 3 components |
| 3 | add_code_connect_map | ✅ Pass | |
| 4 | Verify in Figma | ✅ Pass | Code visible in Dev Mode |
| 5 | send_code_connect_mappings | ✅ Pass | Uploaded 3 mappings |
| 6 | get_code_connect_map | ⚠️ Partial | Endpoint unavailable (expected) |
| 7 | Variant filtering | ✅ Pass | |
| 8 | Prop mappings | ✅ Pass | |
| 9 | Documentation links | ✅ Pass | |
| 10 | Non-Enterprise error | ✅ Pass | Graceful error message |
| 11 | Invalid node ID | ✅ Pass | Helpful error message |

## Issues Found

None / List any issues

## Screenshots

- [ ] Dev Mode with code example
- [ ] Variant-specific examples
- [ ] Documentation links

## Recommendations

Any suggestions for improvements
```

---

## Success Criteria Summary

Phase 3 Code Connect tools are considered fully tested when:

- ✅ All 4 tools execute without crashes
- ✅ Enterprise plan validation works
- ✅ Mappings upload successfully
- ✅ Mappings appear in Figma Dev Mode
- ✅ Variant filtering works correctly
- ✅ Documentation links are clickable
- ✅ Error messages are helpful and actionable
- ✅ Graceful handling of unavailable endpoints

---

## Next Steps After Testing

1. **Document any issues** found during testing
2. **Create example mappings** for common components
3. **Share with team** for broader testing
4. **Update documentation** based on findings
5. **Consider Phase 4** write operations implementation

---

## Support

For issues or questions:
- Check `PHASE_3_CODE_CONNECT_PLAN.md` for implementation details
- Review `CHANGELOG.md` for known limitations
- Consult Figma Code Connect documentation: https://www.figma.com/developers/docs/code-connect

---

**Document Version:** 1.0  
**Last Updated:** 2026-03-19  
**Status:** Ready for Testing