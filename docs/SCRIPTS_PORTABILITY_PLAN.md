# Scripts Portability — Action Plan

> **Source analysis:** [`docs/SCRIPTS_PORTABILITY_ANALYSIS.md`](./SCRIPTS_PORTABILITY_ANALYSIS.md)  
> **Scope:** `scripts/` directory — all four pipelines

---

## Pipeline Overview

| Pipeline | Entry Point | Portability |
|---|---|---|
| **Tokens** | `scripts/tokens/app.mjs` | ⚠️ Medium — 5 hardcoded values |
| **Icons** | `scripts/icons/app.mjs` | 🔴 Low — 7 hardcoded values |
| **Component Metadata** | Console paste scripts | ✅ High — fully generic |
| **Dev Resources** | `scripts/dev-resources/app.mjs` | 🔴 Low — data file is project-specific |

**Core finding:** The algorithmic logic in every script is excellent and fully reusable. The configuration layer is deeply project-specific and currently embedded directly in the scripts. The primary refactoring goal is **separating configuration from logic** using a single `scripts/scripts.config.mjs` file per project.

---

## Critical Issues Found

### 1. Namespace Inconsistency — Latent Bug 🐛

`scripts/tokens/figma-plugin-token-json/code.js` uses `"org.sds"` while `scripts/tokens/app.mjs` uses `"com.figma.sds"`. Plugin-generated `tokens.json` will fail to process correctly with `app.mjs` because the `$extensions` key won't match.

**Fix:** Update `NAMESPACE` in `figma-plugin-token-json/code.js` to match `app.mjs`.

---

### 2. Hardcoded Figma Node IDs — Breaks on Any Other File 🔴

`scripts/icons/app.mjs` line 12:
```js
const ROOT_TRAVERSE_IDS = ["7809:18809", "522:12152"]; // Page ID > Section ID
```
These IDs are specific to this Figma file and break immediately for any other project.

**Fix:** Move to `scripts.config.mjs` → `icons.rootTraverseIds`.

---

### 3. Hardcoded File URL in Figma Plugin 🔴

`scripts/icons/figma-plugin-icons-tsx/code.js` line 2:
```js
const FILE_URL = "https://figma.com/design/J0KLPKXiONDRssXD1AX9Oi";
```

**Fix:** Add a `// === PROJECT CONFIG ===` section at the top with instructions to update per project.

---

### 4. No Input Validation — Silent Failures ⚠️

Both `tokens/app.mjs` and `icons/app.mjs` silently fail with cryptic errors when `FIGMA_ACCESS_TOKEN` or `FIGMA_FILE_KEY` are missing.

**Fix:** Add guard clauses at the top of each script:
```js
if (!process.env.FIGMA_FILE_KEY && !SKIP_REST_API) {
  console.error("ERROR: FIGMA_FILE_KEY is not set. Copy .env-rename to .env.");
  process.exit(1);
}
```

---

## Primary Recommendation: Create `scripts/scripts.config.mjs`

A single configuration file per project externalizes all project-specific constants. Scripts import from this file instead of having inline constants.

### Three-Tier Configuration Hierarchy

```
Tier 1: .env                             → Secrets (FIGMA_ACCESS_TOKEN, FIGMA_FILE_KEY)
Tier 2: scripts/scripts.config.mjs      → Project identity (prefix, namespace, paths, collections)
Tier 3: scripts/dev-resources/devResources.mjs → Component-to-URL mapping data
```

### Values to Extract per Script

**`tokens/app.mjs` → `config.tokens`:**

| Current Hardcoded Value | Config Key |
|---|---|
| `"../../src"` | `outputDir` |
| `"com.figma.sds"` | `tokenNamespace` |
| `"sds-"` | `cssTokenPrefix` |
| `true` | `convertToRem` |
| `COLLECTION_DATA` object | `collections` |
| `["sds_light"]` | `collections.color.settings.colorSchemes` |
| `["sds_dark"]` | `collections.color.settings.colorSchemesDark` |

**`icons/app.mjs` → `config.icons`:**

| Current Hardcoded Value | Config Key |
|---|---|
| `"Size=16"` | `iconVariantName` |
| `["7809:18809", "522:12152"]` | `rootTraverseIds` |
| `"../../src/ui/icons/index.ts"` | `indexOutputPath` |
| `"../../src/figma/icons/Icons.figma.tsx"` | `codeConnectOutputPath` |
| `"../../src/ui/icons/"` | `componentOutputDir` |
| `'from "primitives"'` | `componentImport` |
| `"<FIGMA_ICONS_BASE>"` | `figmaUrlConstant` |
| `{ "20":"20", ... }` | `sizeEnum` |
| `10000` (ms) | `s3WaitMs` |

---

## Implementation Steps

### Phase 1 — Prepare Scripts for Multi-Project Use

- [ ] **Create `scripts/scripts.config.mjs`** — full template in [`SCRIPTS_PORTABILITY_ANALYSIS.md §10`](./SCRIPTS_PORTABILITY_ANALYSIS.md#10-sample-configuration-files)
- [ ] **Refactor `tokens/app.mjs`** — replace hardcoded constants block (lines 8–78) with config imports
- [ ] **Refactor `icons/app.mjs`** — replace hardcoded constants block (lines 8–13) with config imports
- [ ] **Add input validation** to both `tokens/app.mjs` and `icons/app.mjs`
- [ ] **Fix namespace** in `tokens/figma-plugin-token-json/code.js` to match `tokenNamespace` in config
- [ ] **Add `// === PROJECT CONFIG ===` section** to `icons/figma-plugin-icons-tsx/code.js`
- [ ] **Fix `dev-resources/app.mjs`** to use absolute path for `figma.config.json` import

### Phase 2 — Set Up in a New Project

- [ ] Copy `scripts/` directory to new project
- [ ] Copy `.env-rename` → `.env`, fill in credentials
- [ ] Verify `.env` is in `.gitignore`
- [ ] Customize `scripts/scripts.config.mjs` for the new project
- [ ] Customize `scripts/dev-resources/devResources.mjs` with project components
- [ ] Add npm scripts to `package.json`

### Phase 3 — Verify

- [ ] `npm run script:tokens` (offline) — verify `src/theme.css` is generated
- [ ] `npm run script:tokens:rest` — verify Figma data is fetched
- [ ] `npm run script:icons` (offline) — verify icon TSX files are generated
- [ ] `npm run script:icons:rest` — verify icons are fetched from Figma
- [ ] `npm run script:dev-resources` — verify Figma dev resources are synced

---

## Additional Refactoring Recommendations

| Priority | Recommendation |
|---|---|
| 🔴 High | Create `scripts/scripts.config.mjs` and refactor all scripts to import from it |
| 🔴 High | Fix namespace inconsistency between plugin and `app.mjs` |
| 🟡 Medium | Add input validation / guard clauses to `tokens/app.mjs` and `icons/app.mjs` |
| 🟡 Medium | Replace relative `WRITE_DIR` with `path.resolve(__dirname, config.outputDir)` |
| 🟡 Medium | Add `// === PROJECT CONFIG ===` section to all Figma plugin files |
| 🟢 Low | Add structured logging with timestamps and log levels |
| 🟢 Low | Deduplicate utility functions (`rgbToHex`, `sanitizeName`, etc.) across plugin files |
| 🟢 Low | Make S3 wait time overridable via `ICON_S3_WAIT_MS` environment variable |

---

## Security Notes

- `FIGMA_ACCESS_TOKEN` and `FIGMA_FILE_KEY` are correctly externalized to `.env` ✅
- Verify `.gitignore` includes `.env` (not just `.env-rename`)
- Required token scopes: `file:read`, `variables:read`, `dev_resources:read`, `dev_resources:write`
- Use separate Figma tokens per project — do not share one token across projects

---

## Files That Need Changes

| File | Change Required |
|---|---|
| `scripts/scripts.config.mjs` | **CREATE** — new file, full template in analysis doc |
| `scripts/tokens/app.mjs` | Refactor constants block to import from config |
| `scripts/icons/app.mjs` | Refactor constants block to import from config |
| `scripts/tokens/figma-plugin-token-json/code.js` | Fix `NAMESPACE` to match `tokenNamespace` in config |
| `scripts/icons/figma-plugin-icons-tsx/code.js` | Add config section, update `FILE_URL` |
| `scripts/dev-resources/app.mjs` | Fix `figma.config.json` import path to use `path.resolve` |
| `scripts/dev-resources/devResources.mjs` | Update `STORYBOOK_URL` and all component mappings per project |

---

*Full analysis with before/after code examples, sample config files, and troubleshooting guide:*  
*→ [`docs/SCRIPTS_PORTABILITY_ANALYSIS.md`](./SCRIPTS_PORTABILITY_ANALYSIS.md)*