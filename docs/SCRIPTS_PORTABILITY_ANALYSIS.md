
# Scripts Portability Analysis & Multi-Project Integration Guide

> **Generated:** 2026-03-25 | **Scope:** `scripts/` directory — all four pipelines  
> **Purpose:** Comprehensive audit for reusability, refactoring recommendations, and standardized multi-project integration.

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Script Inventory & Deep Analysis](#2-script-inventory--deep-analysis)
   - 2.1 [tokens/fromFigma.mjs](#21-tokensfromfigmamjs)
   - 2.2 [tokens/app.mjs](#22-tokensappmjs)
   - 2.3 [tokens/figma-plugin-token-json/code.js](#23-tokensfigma-plugin-token-jsoncodejs)
   - 2.4 [tokens/figma-plugin-styles-json/code.js](#24-tokensfigma-plugin-styles-jsoncodejs)
   - 2.5 [icons/app.mjs](#25-iconsappmjs)
   - 2.6 [icons/figma-plugin-icons-tsx/code.js](#26-iconsfigma-plugin-icons-tsxcodejs)
   - 2.7 [component-metadata/exportComponentJSON.js](#27-component-metadataexportcomponentjsonjs)
   - 2.8 [component-metadata/importComponentJSON.js](#28-component-metadataimportcomponentjsonjs)
   - 2.9 [dev-resources/app.mjs](#29-dev-resourcesappmjs)
   - 2.10 [dev-resources/devResources.mjs](#210-dev-resourcesdevresourcesmjs)
3. [Portability Evaluation Matrix](#3-portability-evaluation-matrix)
4. [Hardcoded Values Inventory](#4-hardcoded-values-inventory)
5. [Security Considerations](#5-security-considerations)
6. [Refactoring Recommendations](#6-refactoring-recommendations)
7. [Standardized Integration System Design](#7-standardized-integration-system-design)
8. [Step-by-Step Implementation Instructions](#8-step-by-step-implementation-instructions)
9. [Before & After Code Examples](#9-before--after-code-examples)
10. [Sample Configuration Files](#10-sample-configuration-files)
11. [Troubleshooting Guide](#11-troubleshooting-guide)
12. [Quick-Start Checklist](#12-quick-start-checklist)

---

## 1. Executive Summary

The `scripts/` directory contains **four distinct pipelines** that bridge Figma design data with a front-end codebase:

| Pipeline | Entry Point | Execution Context | Portability Score |
|---|---|---|---|
| **Tokens** | `tokens/app.mjs` | Node.js (REST or offline) | ⚠️ Medium — 5 hardcoded values |
| **Icons** | `icons/app.mjs` | Node.js (REST or offline) | 🔴 Low — 7 hardcoded values |
| **Component Metadata** | Console paste scripts | Figma JS Console | ✅ High — fully generic |
| **Dev Resources** | `dev-resources/app.mjs` | Node.js (REST only) | 🔴 Low — entire data file is project-specific |

**Core finding:** The *algorithmic logic* in all scripts is highly reusable. The *configuration layer* is deeply project-specific and currently embedded directly in the scripts. The primary refactoring goal is **separating configuration from logic** using a dedicated `scripts.config.mjs` file per project.

---

## 2. Script Inventory & Deep Analysis

### 2.1 `tokens/fromFigma.mjs`

**Purpose:** Core library module. Fetches Figma file styles and local variables via REST API, then transforms the raw REST responses into W3C Design Token Community Group (DTCG) format JSON.

**Execution context:** Imported by `tokens/app.mjs`. Never run directly.

**Dependencies:**
- `process.env.FIGMA_ACCESS_TOKEN` — Figma personal access token
- Native `fetch` (Node.js 18+)
- Figma REST API: `GET /v1/files/{key}` and `GET /v1/files/{key}/variables/local`

**Hardcoded values:**

| Value | Location | Type |
|---|---|---|
| `"https://api.figma.com/v1/files"` | Line 3 | Infrastructure constant (acceptable) |
| `"@"` (`KEY_PREFIX_COLLECTION`) | Line 4 | Exported constant — used as collection key prefix in W3C token JSON |

**Project-specific elements:** None beyond the exported `KEY_PREFIX_COLLECTION`. This module is the most reusable in the entire codebase.

**Portability verdict:** ✅ **Fully reusable as-is.** The `KEY_PREFIX_COLLECTION` export is a design decision that other projects can override in their own config.

---

### 2.2 `tokens/app.mjs`

**Purpose:** Orchestrator. Reads `tokens.json` and `styles.json` (either fetched from Figma or pre-existing on disk), processes them into CSS custom properties, and writes `src/theme.css`. Also generates the `tokenVariableSyntaxAndDescriptionSnippet.js` Figma console script.

**Execution context:** `node --env-file=../../.env app.mjs [--skip-rest-api]`

**Dependencies:**
- `./fromFigma.mjs` (local)
- `process.env.FIGMA_FILE_KEY`
- `process.env.FIGMA_ACCESS_TOKEN` (via fromFigma.mjs)
- Node.js built-in `fs`

**Hardcoded values — CRITICAL:**

| Constant | Value | Line | Impact |
|---|---|---|---|
| `WRITE_DIR` | `"../../src"` | 10 | Output path — breaks if directory structure differs |
| `CONVERT_TO_REM` | `true` | 12 | Unit conversion — may not suit all projects |
| `NAMESPACE` | `"com.figma.sds"` | 14 | W3C token `$extensions` namespace — must be unique per org |
| `TOKEN_PREFIX` | `"sds-"` | 16 | CSS custom property prefix — must match design system name |
| `COLLECTION_DATA` | Object (lines 22–78) | 22–78 | **Entire collection structure** — names, modes, color schemes, replacements |

**Collection-specific hardcoded values inside `COLLECTION_DATA`:**
- Collection names: `color_primitives`, `color`, `size`, `typography_primitives`, `typography`
- Color scheme mode names: `sds_light`, `sds_dark`
- Replacement strings: `color_primitives → color`, `typography_primitives → typography`
- Font weight label replacements (e.g., `"Extra Bold Italic" → "800 italic"`)

**Output files written:**
- `../../src/theme.css` — main CSS output
- `./tokenVariableSyntaxAndDescriptionSnippet.js` — Figma console snippet (generated artifact)
- `./tokens.json` — raw Figma variables (when not skipping REST)
- `./styles.json` — raw Figma styles (when not skipping REST)

**Portability verdict:** ⚠️ **Requires configuration extraction.** The algorithm is excellent and fully reusable; only the constants at the top need to move to a config file.

---

### 2.3 `tokens/figma-plugin-token-json/code.js`

**Purpose:** Figma plugin alternative to the REST API approach. Exports local variables from the currently open Figma file as W3C DTCG JSON, displayed in a plugin UI textarea for copy-paste.

**Execution context:** Figma plugin sandbox (browser-like, no Node.js).

**Hardcoded values:**

| Constant | Value | Issue |
|---|---|---|
| `NAMESPACE` | `"org.sds"` | **Inconsistent** with `app.mjs` which uses `"com.figma.sds"` |
| `KEY_PREFIX_COLLECTION` | `"@"` | Duplicated from `fromFigma.mjs` (cannot import in plugin context) |

**Critical inconsistency:** The namespace `"org.sds"` in the plugin does not match `"com.figma.sds"` in `app.mjs`. This means tokens exported via the plugin will have different `$extensions` keys than those fetched via REST, causing `app.mjs` to fail to find the `figmaId` for each variable. **This is a latent bug.**

**Portability verdict:** ⚠️ **Usable but has a namespace bug.** Namespace must be synchronized with `app.mjs`.

---

### 2.4 `tokens/figma-plugin-styles-json/code.js`

**Purpose:** Figma plugin that exports local effect styles, paint styles, and text styles as JSON for copy-paste into `styles.json`.

**Execution context:** Figma plugin sandbox.

**Hardcoded values:** None project-specific. The `RGBAToHexA` and `colorToHex` utility functions are duplicated from `figma-plugin-token-json/code.js`.

**Portability verdict:** ✅ **Fully reusable as-is.**

---

### 2.5 `icons/app.mjs`

**Purpose:** Fetches icon components from Figma, downloads their SVG exports, and generates: (1) React TSX icon components, (2) a TypeScript index barrel file, and (3) a Figma Code Connect `.figma.tsx` file.

**Execution context:** `node --env-file=../../.env app.mjs [--skip-rest-api]`

**Dependencies:**
- `process.env.FIGMA_ACCESS_TOKEN`
- `process.env.FIGMA_FILE_KEY`
- Native `fetch` (Node.js 18+)
- Node.js built-in `fs`

**Hardcoded values — CRITICAL:**

| Constant | Value | Line | Impact |
|---|---|---|---|
| `ICON_VARIANT_NAME` | `"Size=16"` | 10 | Figma variant name for the 16px icon — project-specific |
| `ROOT_TRAVERSE_IDS` | `["7809:18809", "522:12152"]` | 12 | Figma node IDs for Page > Section — **breaks for any other file** |
| Output: `../../src/ui/icons/index.ts` | (line 45) | 45 | Output path — project-specific directory structure |
| Output: `../../src/figma/icons/Icons.figma.tsx` | (line 49) | 49 | Output path — project-specific |
| Output: `../../src/ui/icons/${fileName}.tsx` | (line 59) | 59 | Output path — project-specific |
| Import statement | `from "primitives"` | 206 | Component library import alias — project-specific |
| Code Connect URL | `<FIGMA_ICONS_BASE>?node-id=...` | 225 | URL constant key — must match `figma.config.json` |
| Icon size enum | `{ "20":"20", "24":"24", "32":"32", "40":"40", "48":"48" }` | 225 | Figma variant values — project-specific |
| S3 wait time | `10000` ms | 155 | Hardcoded delay — may be too long or too short |

**Portability verdict:** 🔴 **Requires significant configuration extraction before reuse.**

---

### 2.6 `icons/figma-plugin-icons-tsx/code.js`

**Purpose:** Figma plugin alternative to the REST API icon pipeline. Generates the same React TSX component strings and index exports, displayed in plugin UI textareas.

**Execution context:** Figma plugin sandbox.

**Hardcoded values:**

| Constant | Value | Line | Impact |
|---|---|---|---|
| `FILE_URL` | `"https://figma.com/design/J0KLPKXiONDRssXD1AX9Oi"` | 2 | **Hardcoded Figma file URL** — breaks for any other file |
| `_FILE_URL` | Staging URL (unused) | 1 | Dead code / staging artifact |
| Width check | `child.width === 16` | 25 | Hardcoded pixel size — project-specific |
| Import statement | `from "primitives"` | 19 | Component library alias — project-specific |
| Icon size enum | Same as `icons/app.mjs` | 44 | Project-specific |

**Portability verdict:** 🔴 **Not portable without modification.** The hardcoded file URL is the most critical issue.

---

### 2.7 `component-metadata/exportComponentJSON.js`

**Purpose:** Figma console script. Traverses all pages in the current Figma file and exports component/component-set metadata (id, page, name, description) as a JSON object.

**Execution context:** Figma JS console (paste and run).

**Hardcoded values:** None. The `<FIGMA_${page}_${name}>` constant format is a naming convention, not a hardcoded value.

**Portability verdict:** ✅ **Fully reusable as-is across any Figma file.**

---

### 2.8 `component-metadata/importComponentJSON.js`

**Purpose:** Figma console script. Takes a JSON object (pasted as `const json = {}`) and writes descriptions back to matching components in the current Figma file.

**Execution context:** Figma JS console (paste and run).

**Hardcoded values:**
- `LINE_BREAK = "\n\n"` — paragraph separator (acceptable default)

**Portability verdict:** ✅ **Fully reusable.** Only requires pasting the correct JSON.

---

### 2.9 `dev-resources/app.mjs`

**Purpose:** Syncs "Dev Resources" links (e.g., Storybook story URLs) to Figma component nodes via the Figma REST API. Reads desired state from `devResources.mjs`, compares with current state in Figma, then deletes stale entries and creates new ones.

**Execution context:** `node --env-file=../../.env app.mjs`

**Dependencies:**
- `process.env.FIGMA_ACCESS_TOKEN`
- `process.env.FIGMA_FILE_KEY`
- `../../figma.config.json` — reads `codeConnect.documentUrlSubstitutions` to resolve node IDs
- `./devResources.mjs` — desired dev resource definitions

**Hardcoded values:**

| Constant | Value | Line | Impact |
|---|---|---|---|
| `BATCH_DELETE_SIZE` | `10` | 10 | Rate limiting batch size — reasonable default |
| `BATCH_SLEEP_MS` | `2000` | 11 | Rate limiting delay — reasonable default |
| Import path | `../../figma.config.json` | 1 | Relative path — breaks if directory depth changes |

**Portability verdict:** ⚠️ **Medium portability.** The `app.mjs` logic is reusable; only `devResources.mjs` and the `figma.config.json` path are project-specific.

---

### 2.10 `dev-resources/devResources.mjs`

**Purpose:** Configuration file. Maps Figma component constant keys (e.g., `<FIGMA_BUTTONS_BUTTON>`) to arrays of dev resource objects (name + URL).

**Hardcoded values:**

| Value | Impact |
|---|---|
| `STORYBOOK_URL = "https://figma.github.io/sds/storybook/?path=/story/"` | **Project-specific Storybook base URL** |
| All `<FIGMA_*>` keys | Project-specific component constants |
| All Storybook story path suffixes | Project-specific story IDs |

**Portability verdict:** 🔴 **Entirely project-specific by design.** This file IS the project configuration — it should be treated as such and never shared verbatim.

---

## 3. Portability Evaluation Matrix

```
Script                                    | Reusable Logic | Config Separation | Portability
------------------------------------------|----------------|-------------------|------------
tokens/fromFigma.mjs                      |      ✅ Yes     |      ✅ Done       |  ✅ HIGH
tokens/app.mjs                            |      ✅ Yes     |      ❌ Needed     |  ⚠️ MEDIUM
tokens/figma-plugin-token-json/code.js    |      ✅ Yes     |      ⚠️ Partial    |  ⚠️ MEDIUM
tokens/figma-plugin-styles-json/code.js   |      ✅ Yes     |      ✅ Done       |  ✅ HIGH
icons/app.mjs                             |      ✅ Yes     |      ❌ Needed     |  🔴 LOW
icons/figma-plugin-icons-tsx/code.js      |      ✅ Yes     |      ❌ Needed     |  🔴 LOW
component-metadata/exportComponentJSON.js |      ✅ Yes     |      ✅ N/A        |  ✅ HIGH
component-metadata/importComponentJSON.js |      ✅ Yes     |      ✅ N/A        |  ✅ HIGH
dev-resources/app.mjs                     |      ✅ Yes     |      ⚠️ Partial    |  ⚠️ MEDIUM
dev-resources/devResources.mjs            |      ❌ Data    |      ❌ IS config  |  🔴 LOW
```

---

## 4. Hardcoded Values Inventory

### Environment Variables (already externalized — ✅)
```
FIGMA_ACCESS_TOKEN   — Figma personal access token
FIGMA_FILE_KEY       — Figma file key (e.g., J0KLPKXiONDRssXD1AX9Oi)
```

### Values That Must Be Extracted to Config

**tokens/app.mjs:**
```js
WRITE_DIR = "../../src"                    // → config: outputDir
NAMESPACE = "com.figma.sds"               // → config: tokenNamespace
TOKEN_PREFIX = "sds-"                     // → config: cssTokenPrefix
COLLECTION_DATA = { ... }                 // → config: collections
// Color scheme names inside COLLECTION_DATA:
colorSchemes: ["sds_light"]              // → config: collections.color.settings.colorSchemes
colorSchemesDark: ["sds_dark"]           // → config: collections.color.settings.colorSchemesDark
```

**icons/app.mjs:**
```js
ICON_VARIANT_NAME = "Size=16"            // → config: iconVariantName
ROOT_TRAVERSE_IDS = ["7809:18809", ...]  // → config: iconRootTraverseIds
"../../src/ui/icons/index.ts"            // → config: iconIndexOutputPath
"../../src/figma/icons/Icons.figma.tsx"  // → config: iconCodeConnectOutputPath
"../../src/ui/icons/"                    // → config: iconComponentOutputDir
'from "primitives"'                      // → config: iconComponentImport
"<FIGMA_ICONS_BASE>"                     // → config: iconFigmaUrlConstant
{ "20":"20", "24":"24", ... }            // → config: iconSizeEnum
10000 (sleep ms)                         // → config: iconS3WaitMs
```

**icons/figma-plugin-icons-tsx/code.js:**
```js
FILE_URL = "https://figma.com/design/..."  // → Must be updated per project
child.width === 16                          // → Must match ICON_VARIANT_NAME pixel size
```

**tokens/figma-plugin-token-json/code.js:**
```js
NAMESPACE = "org.sds"   // → Must match tokens/app.mjs NAMESPACE ("com.figma.sds")
```

**dev-resources/devResources.mjs:**
```js
STORYBOOK_URL = "https://figma.github.io/sds/storybook/?path=/story/"  // → config: storybookBaseUrl
// All <FIGMA_*> keys and story paths → entirely project-specific data
```

---

## 5. Security Considerations

### Current State
| Item | Status | Risk |
|---|---|---|
| `FIGMA_ACCESS_TOKEN` in `.env` | ✅ Externalized | Low — `.gitignore` should exclude `.env` |
| `FIGMA_FILE_KEY` in `.env` | ✅ Externalized | Low |
| `FIGMA_FILE_KEY` in `.env-rename` | ⚠️ Example file committed | Low — it's a template, not a secret |
| Figma file URLs in `figma.config.json` | ℹ️ Committed | Acceptable — file IDs are not secrets |
| Figma node IDs in `icons/app.mjs` | ⚠️ Committed | Low — node IDs are not secrets but are project-specific |
| Figma variable IDs in `tokenVariableSyntaxAndDescriptionSnippet.js` | ℹ️ Generated artifact | Low — IDs are not secrets |

### Recommendations for Multi-Project Sharing
1. **Never commit `.env` files** — verify `.gitignore` includes `.env` (not just `.env-rename`)
2. **Token scopes:** The `FIGMA_ACCESS_TOKEN` needs scopes: `file:read`, `variables:read`, `dev_resources:read`, `dev_resources:write`. Document this in setup guides.
3. **Separate tokens per project** — do not share a single Figma token across multiple projects; use per-project service accounts where possible.
4. **`figma.config.json` is safe to commit** — it contains only file/node IDs, not credentials.
5. **Generated files** (`tokenVariableSyntaxAndDescriptionSnippet.js`, `tokens.json`, `styles.json`, `icons.json`) should be in `.gitignore` or clearly marked as generated artifacts.

---

## 6. Refactoring Recommendations

### 6.1 Create a `scripts.config.mjs` per project

Extract all project-specific constants into a single configuration file. Scripts import from this file rather than having inline constants.

**Priority: HIGH** — This single change makes all scripts portable.

### 6.2 Fix the Namespace Inconsistency (tokens pipeline)

`tokens/figma-plugin-token-json/code.js` uses `"org.sds"` while `tokens/app.mjs` uses `"com.figma.sds"`. These must match for the plugin-generated `tokens.json` to be processable by `app.mjs`.

**Fix:** Standardize on one namespace and document it in `scripts.config.mjs`.

### 6.3 Deduplicate Utility Functions

`RGBAToHexA`, `colorToHex`, `rgbToHex`, `sanitizeName`, and `uniqueKeyIdMaps` appear in multiple files. Since Figma plugins cannot use ES module imports, create a comment-delimited "copy-paste utility block" that can be maintained in one place and pasted into plugin files.

### 6.4 Add Input Validation to `tokens/app.mjs`

Currently, if `FIGMA_FILE_KEY` is undefined, the script silently fails with a cryptic fetch error. Add guard clauses:

```js
if (!process.env.FIGMA_FILE_KEY) {
  console.error("ERROR: FIGMA_FILE_KEY environment variable is not set.");
  console.error("Copy .env-rename to .env and fill in your values.");
  process.exit(1);
}
```

### 6.5 Add Input Validation to `icons/app.mjs`

Same issue — add guards for `FIGMA_ACCESS_TOKEN` and `FIGMA_FILE_KEY`.

### 6.6 Make S3 Wait Time Configurable

The 10-second hardcoded sleep in `icons/app.mjs` is fragile. Make it configurable with a sensible default:

```js
const S3_WAIT_MS = parseInt(process.env.ICON_S3_WAIT_MS || "10000");
```

### 6.7 Replace Relative `WRITE_DIR` with Absolute Path Resolution

```js
// Before
const WRITE_DIR = "../../src";

// After
import { fileURLToPath } from "url";
import path from "path";
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WRITE_DIR = path.resolve(__dirname, config.outputDir);
```

### 6.8 Add Structured Logging

Replace scattered `console.log` calls with a simple logger that includes timestamps and log levels:

```js
const log = {
  info: (msg) => console.log(`[${new Date().toISOString()}] INFO: ${msg}`),
  warn: (msg) => console.warn(`[${new Date().toISOString()}] WARN: ${msg}`),
  error: (msg) => console.error(`[${new Date().toISOString()}] ERROR: ${msg}`),
};
```

### 6.9 Update Figma Plugin Files to Reference Config

For Figma plugin files (which cannot import modules), add a clearly marked `// === PROJECT CONFIG ===` section at the top with instructions to update before use.

### 6.10 Version-Pin the Figma API Version

Consider adding `?version=X` to Figma API calls or documenting the API version used, to protect against breaking changes.

---

## 7. Standardized Integration System Design

### 7.1 Recommended Directory Structure

```
my-project/
├── .env                          # ← NOT committed (gitignored)
├── .env-rename                   # ← Committed template
├── figma.config.json             # ← Committed (Code Connect config)
├── scripts/
│   ├── scripts.config.mjs        # ← NEW: All project-specific config
│   ├── tokens/
│   │   ├── app.mjs               # ← Core script (no project-specific values)
│   │   ├── fromFigma.mjs         # ← Core library (no changes needed)
│   │   ├── tokens.json           # ← Generated (gitignored or committed)
│   │   ├── styles.json           # ← Generated (gitignored or committed)
│   │   ├── tokenVariableSyntaxAndDescriptionSnippet.js  # ← Generated
│   │   ├── figma-plugin-token-json/
│   │   │   ├── code.js           # ← Update NAMESPACE to match config
│   │   │   └── manifest.json
│   │   └── figma-plugin-styles-json/
│   │       ├── code.js           # ← No changes needed
│   │       └── manifest.json
│   ├── icons/
│   │   ├── app.mjs               # ← Core script (reads from scripts.config.mjs)
│   │   ├── icons.json            # ← Generated (gitignored or committed)
│   │   ├── icons-index.txt       # ← Generated
│   │   ├── Icons.figma.txt       # ← Generated
│   │   └── figma-plugin-icons-tsx/
│   │       ├── code.js           # ← Update FILE_URL per project
│   │       └── manifest.json
│   ├── component-metadata/
│   │   ├── exportComponentJSON.js  # ← No changes needed
│   │   ├── importComponentJSON.js  # ← No changes needed
│   │   └── components.json         # ← Generated
│   └── dev-resources/
│       ├── app.mjs               # ← Core script (reads from scripts.config.mjs)
│       └── devResources.mjs      # ← Project-specific data (always customize)
└── src/
    └── theme.css                 # ← Generated by tokens pipeline
```

### 7.2 Configuration Management Strategy

**Single source of truth:** `scripts/scripts.config.mjs`

This file is committed to version control and contains all project-specific non-secret configuration. Secrets remain in `.env`.

**Three-tier configuration hierarchy:**
```
Tier 1: .env                    → Secrets (FIGMA_ACCESS_TOKEN, FIGMA_FILE_KEY)
Tier 2: scripts/scripts.config.mjs → Project identity (prefix, namespace, paths, collections)
Tier 3: scripts/dev-resources/devResources.mjs → Component-to-URL mapping data
```

### 7.3 Naming Conventions

| Item | Convention | Example |
|---|---|---|
| CSS token prefix | `{project-abbreviation}-` | `sds-`, `myapp-`, `ds-` |
| W3C namespace | `com.{org}.{project}` | `com.figma.sds`, `com.acme.myapp` |
| Collection names | `snake_case` matching Figma | `color_primitives`, `size` |
| Color scheme modes | `{prefix}_{mode}` | `sds_light`, `sds_dark` |
| Figma URL constants | `<FIGMA_{PAGE}_{COMPONENT}>` | `<FIGMA_BUTTONS_BUTTON>` |

### 7.4 Version Control Considerations

**What to commit:**
- All `*.mjs` and `*.js` script source files
- `scripts.config.mjs`
- `figma.config.json`
- `devResources.mjs`
- `.env-rename` (template only)
- Generated data files (`tokens.json`, `styles.json`, `icons.json`) — **recommended to commit** so the pipeline can run offline (`--skip-rest-api`)

**What NOT to commit:**
- `.env` (secrets)
- `src/theme.css` — **debatable**: committing it means CI doesn't need Figma access; not committing ensures it's always fresh

**Recommended `.gitignore` additions:**
```gitignore
.env
# Uncomment if you prefer not to commit generated CSS:
# src/theme.css
```

### 7.5 Dependency Management

The scripts have **zero npm dependencies** beyond Node.js built-ins. This is an excellent design choice. Requirements:

- **Node.js 18+** — required for native `fetch` and `--env-file` flag
- **Figma API access** — personal access token with appropriate scopes

Document these in `scripts/README.md` for each pipeline.

---

## 8. Step-by-Step Implementation Instructions

### Phase 1: Prepare Scripts for Multi-Project Use

**Step 1: Create `scripts/scripts.config.mjs`**

Create this file in the `scripts/` directory. It becomes the single configuration file for the entire scripts pipeline. See [Section 10](#10-sample-configuration-files) for the full template.

**Step 2: Refactor `tokens/app.mjs` to import from config**

Replace the hardcoded constants block (lines 8–78) with:
```js
import config from "../scripts.config.mjs";
const FILE_KEY = process.env.FIGMA_FILE_KEY;
const SKIP_REST_API = process.argv.includes("--skip-rest-api");
const { outputDir: WRITE_DIR, tokenNamespace: NAMESPACE, cssTokenPrefix: TOKEN_PREFIX,
        convertToRem: CONVERT_TO_REM, collections: COLLECTION_DATA } = config.tokens;
```

**Step 3: Refactor `icons/app.mjs` to import from config**

Replace the hardcoded constants block (lines 8–13) with:
```js
import config from "../scripts.config.mjs";
const { iconVariantName: ICON_VARIANT_NAME, rootTraverseIds: ROOT_TRAVERSE_IDS,
        indexOutputPath, codeConnectOutputPath, componentOutputDir,
        componentImport, figmaUrlConstant, sizeEnum, s3WaitMs } = config.icons;
```

**Step 4: Add input validation guards**

Add to the top of both `tokens/app.mjs` and `icons/app.mjs`:
```js
if (!process.env.FIGMA_ACCESS_TOKEN && !SKIP_REST_API) {
  console.error("ERROR: FIGMA_
ACCESS_TOKEN environment variable is not set.");
  process.exit(1);
}
if (!process.env.FIGMA_FILE_KEY && !SKIP_REST_API) {
  console.error("ERROR: FIGMA_FILE_KEY environment variable is not set.");
  console.error("Copy .env-rename to .env and fill in your values.");
  process.exit(1);
}
```

**Step 5: Fix namespace inconsistency in `tokens/figma-plugin-token-json/code.js`**

Change line 2 from:
```js
const NAMESPACE = "org.sds";
```
To match whatever value is in `scripts.config.mjs`:
```js
// === PROJECT CONFIG — update this to match scripts.config.mjs tokenNamespace ===
const NAMESPACE = "com.figma.sds"; // must match scripts.config.mjs tokens.tokenNamespace
```

**Step 6: Update `icons/figma-plugin-icons-tsx/code.js`**

Replace the hardcoded `FILE_URL` with a comment block:
```js
// === PROJECT CONFIG — update FILE_URL to your Figma file URL ===
const FILE_URL = "https://figma.com/design/YOUR_FILE_KEY_HERE";
// Icon variant pixel width (must match iconVariantName in scripts.config.mjs)
const ICON_VARIANT_WIDTH = 16;
// Icon size enum (must match sizeEnum in scripts.config.mjs)
const ICON_SIZE_ENUM = { "20": "20", "24": "24", "32": "32", "40": "40", "48": "48" };
```

**Step 7: Update `dev-resources/app.mjs` to use absolute path for `figma.config.json`**

```js
// Before
import * as figmaJSON from "../../figma.config.json" with { type: "json" };

// After
import { fileURLToPath } from "url";
import path from "path";
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const figmaJSON = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, "../../figma.config.json"), "utf-8")
);
```

---

### Phase 2: Set Up Scripts in a New Project

**Step 1: Copy the scripts directory**

```bash
cp -r /path/to/source-project/scripts /path/to/new-project/scripts
```

**Step 2: Create `.env` from the template**

```bash
cp .env-rename .env
# Edit .env with your project's values:
# FIGMA_ACCESS_TOKEN=your_token_here
# FIGMA_FILE_KEY=your_file_key_here
```

**Step 3: Create `scripts/scripts.config.mjs`**

Copy the template from Section 10 and customize all values for your project.

**Step 4: Update `devResources.mjs`**

Replace all `<FIGMA_*>` keys and Storybook URLs with your project's component constants and story paths.

**Step 5: Update Figma plugin files**

For each plugin file, update the `// === PROJECT CONFIG ===` section:
- `tokens/figma-plugin-token-json/code.js` — update `NAMESPACE`
- `icons/figma-plugin-icons-tsx/code.js` — update `FILE_URL`, `ICON_VARIANT_WIDTH`, `ICON_SIZE_ENUM`

**Step 6: Add npm scripts to `package.json`**

```json
{
  "scripts": {
    "script:dev-resources": "cd scripts/dev-resources; node --env-file=../../.env app.mjs; cd -;",
    "script:icons": "cd scripts/icons; node --env-file=../../.env app.mjs --skip-rest-api; cd -;",
    "script:icons:rest": "cd scripts/icons; node --env-file=../../.env app.mjs; cd -;",
    "script:tokens": "cd scripts/tokens; node --env-file=../../.env app.mjs --skip-rest-api; cd -;",
    "script:tokens:rest": "cd scripts/tokens; node --env-file=../../.env app.mjs; cd -;"
  }
}
```

**Step 7: Verify Node.js version**

```bash
node --version  # Must be 18.0.0 or higher
```

---

### Phase 3: Testing Procedures

**Test 1: Tokens pipeline (offline)**
```bash
# Requires tokens.json and styles.json to exist on disk
npm run script:tokens
# Expected: src/theme.css created/updated, no errors
```

**Test 2: Tokens pipeline (REST API)**
```bash
npm run script:tokens:rest
# Expected: tokens.json and styles.json updated, then src/theme.css written
```

**Test 3: Icons pipeline (offline)**
```bash
# Requires icons.json, icons-index.txt, Icons.figma.txt to exist on disk
npm run script:icons
# Expected: src/ui/icons/*.tsx files created, src/ui/icons/index.ts updated
```

**Test 4: Dev resources sync**
```bash
npm run script:dev-resources
# Expected: "Possible: N • New: N • Deleted: N" summary logged
```

**Test 5: Component metadata export**
1. Open Figma file in browser
2. Open DevTools console
3. Paste contents of `scripts/component-metadata/exportComponentJSON.js`
4. Copy the output JSON
5. Verify it contains your component keys

---

### Phase 4: Maintenance Workflow for Updates Across Projects

**When core script logic changes** (e.g., new Figma API feature):
1. Update the source script in the reference project
2. Copy only the changed `app.mjs` or `fromFigma.mjs` to other projects
3. Do NOT copy `scripts.config.mjs` — each project keeps its own

**When configuration schema changes** (e.g., new config key added):
1. Update `scripts.config.mjs` template in Section 10 of this document
2. Add the new key with a default value to each project's `scripts.config.mjs`
3. Update the consuming script to use the new key with a fallback

**Recommended: Use a shared scripts package (advanced)**

For organizations with many projects, consider publishing the core scripts as a private npm package:
```
@your-org/figma-scripts
  ├── tokens/fromFigma.mjs
  ├── tokens/app.mjs
  ├── icons/app.mjs
  └── dev-resources/app.mjs
```
Each project installs the package and provides only `scripts.config.mjs` and `devResources.mjs`.

---

## 9. Before & After Code Examples

### Example 1: `tokens/app.mjs` — Extracting Configuration

**BEFORE (current state):**
```js
// tokens/app.mjs — lines 8-17
const FILE_KEY = process.env.FIGMA_FILE_KEY;
const SKIP_REST_API = process.argv.includes("--skip-rest-api");
const WRITE_DIR = "../../src";
const CONVERT_TO_REM = true;
const NAMESPACE = "com.figma.sds";
const TOKEN_PREFIX = "sds-";

const COLLECTION_DATA = {
  color_primitives: {
    settings: { prefix: "color" },
  },
  color: {
    settings: {
      prefix: "color",
      colorSchemes: ["sds_light"],
      colorSchemesDark: ["sds_dark"],
      colorSchemeLightRemove: "_light",
      colorSchemeDarkRemove: "_dark",
      replacements: { color_primitives: "color" },
    },
  },
  // ... more collections
};
```

**AFTER (refactored):**
```js
// tokens/app.mjs — lines 1-12 (refactored)
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { getFileStyles, getFileVariables, KEY_PREFIX_COLLECTION } from "./fromFigma.mjs";
import config from "../scripts.config.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FILE_KEY = process.env.FIGMA_FILE_KEY;
const SKIP_REST_API = process.argv.includes("--skip-rest-api");
const { outputDir, tokenNamespace: NAMESPACE, cssTokenPrefix: TOKEN_PREFIX,
        convertToRem: CONVERT_TO_REM, collections: COLLECTION_DATA } = config.tokens;
const WRITE_DIR = path.resolve(__dirname, outputDir);

if (!SKIP_REST_API && !FILE_KEY) {
  console.error("ERROR: FIGMA_FILE_KEY is not set. Copy .env-rename to .env.");
  process.exit(1);
}
```

---

### Example 2: `icons/app.mjs` — Extracting Configuration

**BEFORE (current state):**
```js
// icons/app.mjs — lines 8-13
const TOKEN = process.env.FIGMA_ACCESS_TOKEN;
const FILE_KEY = process.env.FIGMA_FILE_KEY;
const URL_BASE = "https://api.figma.com/v1/files";
const URL_BASE_IMAGES = "https://api.figma.com/v1/images";
const ICON_VARIANT_NAME = "Size=16";
const ROOT_TRAVERSE_IDS = ["7809:18809", "522:12152"];
```

**AFTER (refactored):**
```js
// icons/app.mjs — lines 1-20 (refactored)
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import config from "../scripts.config.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TOKEN = process.env.FIGMA_ACCESS_TOKEN;
const FILE_KEY = process.env.FIGMA_FILE_KEY;
const URL_BASE = "https://api.figma.com/v1/files";
const URL_BASE_IMAGES = "https://api.figma.com/v1/images";
const SKIP_REST_API = process.argv.includes("--skip-rest-api");

const {
  iconVariantName: ICON_VARIANT_NAME,
  rootTraverseIds: ROOT_TRAVERSE_IDS,
  indexOutputPath,
  codeConnectOutputPath,
  componentOutputDir,
  componentImport: COMPONENT_IMPORT,
  figmaUrlConstant: FIGMA_ICONS_BASE,
  sizeEnum: ICON_SIZE_ENUM,
  s3WaitMs: S3_WAIT_MS,
} = config.icons;

if (!SKIP_REST_API && (!TOKEN || !FILE_KEY)) {
  console.error("ERROR: FIGMA_ACCESS_TOKEN and FIGMA_FILE_KEY must be set in .env");
  process.exit(1);
}
```

---

### Example 3: Figma Plugin — Adding a Config Section

**BEFORE (`icons/figma-plugin-icons-tsx/code.js` lines 1-2):**
```js
const _FILE_URL = "https://staging.figma.com/design/YfiqA0yWMXuLJAzkZNpBdy";
const FILE_URL = "https://figma.com/design/J0KLPKXiONDRssXD1AX9Oi";
```

**AFTER:**
```js
// ============================================================
// PROJECT CONFIG — Update these values for each project
// ============================================================
const FILE_URL = "https://figma.com/design/YOUR_FILE_KEY_HERE";
// Icon variant pixel width (match the variant used for SVG export)
const ICON_VARIANT_WIDTH = 16;
// Icon size enum — must match Figma variant property values
const ICON_SIZE_ENUM = { "20": "20", "24": "24", "32": "32", "40": "40", "48": "48" };
// Component library import alias
const COMPONENT_IMPORT = "primitives";
// ============================================================
```

---

### Example 4: Adding Structured Logging

**BEFORE:**
```js
console.log("Sleeping for ten seconds to wait for images to exist...");
console.log("Proceeding....");
console.log(`Retrying ${fails.length} failure(s)...`);
console.log("DONE!");
```

**AFTER:**
```js
const log = {
  info:  (msg) => console.log(`[${new Date().toISOString()}] ℹ️  ${msg}`),
  warn:  (msg) => console.warn(`[${new Date().toISOString()}] ⚠️  ${msg}`),
  error: (msg) => console.error(`[${new Date().toISOString()}] ❌ ${msg}`),
  done:  (msg) => console.log(`[${new Date().toISOString()}] ✅ ${msg}`),
};

log.info(`Sleeping ${S3_WAIT_MS}ms for S3 images to become available...`);
log.info("Proceeding with SVG downloads...");
log.warn(`Retrying ${fails.length} failure(s)...`);
log.done("Icon generation complete!");
```

---

## 10. Sample Configuration Files

### `scripts/scripts.config.mjs` — Full Template

```js
/**
 * scripts.config.mjs
 * 
 * Project-specific configuration for all Figma scripts pipelines.
 * This file is committed to version control.
 * Secrets (FIGMA_ACCESS_TOKEN, FIGMA_FILE_KEY) remain in .env (not committed).
 * 
 * @see scripts/tokens/app.mjs
 * @see scripts/icons/app.mjs
 * @see scripts/dev-resources/app.mjs
 */

export default {

  // ─────────────────────────────────────────────────────────────────────────
  // TOKENS PIPELINE — scripts/tokens/app.mjs
  // ─────────────────────────────────────────────────────────────────────────
  tokens: {
    // Relative path from scripts/tokens/ to the src directory
    outputDir: "../../src",

    // W3C Design Token $extensions namespace. Use reverse-domain notation.
    // MUST match the NAMESPACE in scripts/tokens/figma-plugin-token-json/code.js
    tokenNamespace: "com.figma.sds",

    // Prefix for all CSS custom properties (e.g., --sds-color-brand-default)
    cssTokenPrefix: "sds-",

    // Whether to convert pixel values to rem (divides by 16)
    convertToRem: true,

    // Variable collection definitions.
    // Keys must match Figma collection names (lowercased, underscored, non-alphanumeric stripped).
    // Run exportComponentJSON.js in Figma console to discover your collection names.
    collections: {
      color_primitives: {
        settings: {
          prefix: "color",
        },
      },
      color: {
        settings: {
          prefix: "color",
          // Light mode names from Figma (lower_underscore_case). First = default.
          colorSchemes: ["sds_light"],
          // Dark mode names from Figma (lower_underscore_case). First = default.
          colorSchemesDark: ["sds_dark"],
          // Strings to strip from mode names when generating CSS class names
          colorSchemeLightRemove: "_light",
          colorSchemeDarkRemove: "_dark",
          // String replacements applied to CSS variable reference values
          replacements: {
            color_primitives: "color",
          },
        },
      },
      size: {
        settings: {
          prefix: "size",
          convertPixelToRem: true,
          replacements: {
            "@responsive": "responsive",
          },
        },
      },
      typography_primitives: {
        settings: {
          prefix: "typography",
          convertPixelToRem: true,
          replacements: {
            "@responsive": "responsive",
            "Extra Bold Italic": "800 italic",
            "Semi Bold Italic": "600 italic",
            "Medium Italic": "500 italic",
            "Regular Italic": "400 italic",
            "Extra Light Italic": "200 italic",
            "Light Italic": "300 italic",
            "Black Italic": "900 italic",
            "Bold Italic": "700 italic",
            "Thin Italic": "100 italic",
          },
        },
      },
      typography: {
        settings: {
          prefix: "typography",
          convertPixelToRem: true,
          replacements: {
            typography_primitives: "typography",
          },
        },
      },
    },
  },

  // ─────────────────────────────────────────────────────────────────────────
  // ICONS PIPELINE — scripts/icons/app.mjs
  // ─────────────────────────────────────────────────────────────────────────
  icons: {
    // The Figma variant name for the icon size to export as SVG
    iconVariantName: "Size=16",

    // Figma node IDs to traverse from document root to the icons parent node.
    // Format: ["pageId", "sectionId"] — find these in Figma URL ?node-id=X
    rootTraverseIds: ["7809:18809", "522:12152"],

    // Output path for the TypeScript barrel index file (relative to scripts/icons/)
    indexOutputPath: "../../src/ui/icons/index.ts",

    // Output path for the Figma Code Connect file (relative to scripts/icons/)
    codeConnectOutputPath: "../../src/figma/icons/Icons.figma.tsx",

    // Output directory for individual icon React components (relative to scripts/icons/)
    componentOutputDir: "../../src/ui/icons/",

    // Import statement for the Icon wrapper component
    componentImport: 'import { IconProps, Icon } from "primitives";',

    // The URL constant key used in figma.config.json documentUrlSubstitutions
    figmaUrlConstant: "<FIGMA_ICONS_BASE>",

    // Figma Size variant enum values for Code Connect
    sizeEnum: { "20": "20", "24": "24", "32": "32", "40": "40", "48": "48" },

    // Milliseconds to wait for Figma SVG exports to become available on S3
    // Can also be overridden with ICON_S3_WAIT_MS environment variable
    s3WaitMs: 10000,
  },

  // ─────────────────────────────────────────────────────────────────────────
  // DEV RESOURCES PIPELINE — scripts/dev-resources/app.mjs
  // ─────────────────────────────────────────────────────────────────────────
  devResources: {
    // Number of dev resources to delete per batch (to avoid rate limiting)
    batchDeleteSize: 10,

    // Milliseconds to wait between delete batches
    batchSleepMs: 2000,
  },
};
```

---

### `.env-rename` — Template (committed to version control)

```bash
# Copy this file to .env and fill in your values.
# NEVER commit .env to version control.
#
# Required scopes for FIGMA_ACCESS_TOKEN:
#   - file:read          (tokens, icons pipelines)
#   - variables:read     (tokens pipeline)
#   - dev_resources:read (dev-resources pipeline)
#   - dev_resources:write (dev-resources pipeline)
#
# Find your FIGMA_FILE_KEY in the Figma file URL:
#   https://figma.com/design/YOUR_FILE_KEY_HERE/...

FIGMA_ACCESS_TOKEN=your_token_with_required_scopes
FIGMA_FILE_KEY=your_figma_file_key

# Optional: Override S3 wait time for icon generation (default: 10000ms)
# ICON_S3_WAIT_MS=10000
```

---

### `scripts/dev-resources/devResources.mjs` — Template for New Projects

```js
/**
 * devResources.mjs
 * 
 * Maps Figma component constant keys to dev resource links (e.g., Storybook).
 * Keys must match those in figma.config.json documentUrlSubstitutions.
 * 
 * To find your component keys:
 * 1. Run exportComponentJSON.js in the Figma console
 * 2. The "constant" field in the output is your key
 */

// Your project's Storybook base URL
const STORYBOOK_URL = "https://your-org.github.io/your-project/storybook/?path=/story/";

// prettier-ignore
export const devResources = {
  // Example entries — replace with your project's components:
  "<FIGMA_BUTTONS_BUTTON>": [
    { name: "Button - Storybook", url: `${STORYBOOK_URL}your-lib-buttons--story-button` }
  ],
  "<FIGMA_INPUTS_INPUT_FIELD>": [
    { name: "InputField - Storybook", url: `${STORYBOOK_URL}your-lib-inputs--story-input-field` }
  ],
  // Add all components that should have dev resources in Figma...
};
```

---

## 11. Troubleshooting Guide

### Issue: `fetch is not a function` or `fetch is not defined`
**Cause:** Node.js version is below 18.0.0  
**Fix:** Upgrade Node.js to 18+ (`node --version` to check)

---

### Issue: `Error: Cannot find module '../scripts.config.mjs'`
**Cause:** `scripts.config.mjs` has not been created yet  
**Fix:** Copy the template from Section 10 and customize it for your project

---

### Issue: Tokens pipeline produces empty `theme.css`
**Cause 1:** Collection names in `scripts.config.mjs` don't match Figma variable collection names  
**Fix:** Run `exportComponentJSON.js` in Figma console to see actual collection names. Collection keys in config must be the lowercased, underscored, non-alphanumeric-stripped version of the Figma collection name.

**Cause 2:** `tokens.json` is empty or missing  
**Fix:** Run `npm run script:tokens:rest` to fetch fresh data from Figma

---

### Issue: `app.mjs` fails with `TypeError: Cannot read properties of undefined (reading 'sds_light')`
**Cause:** Color scheme mode name in config doesn't match the mode name in `tokens.json`  
**Fix:** Open `tokens.json`, find your color collection, check the `$extensions.com.figma.sds.modes` array for the exact mode names, and update `colorSchemes`/`colorSchemesDark` in config accordingly.

---

### Issue: Icons pipeline generates no files
**Cause:** `ROOT_TRAVERSE_IDS` in config don't match the current Figma file structure  
**Fix:** Open the Figma file, navigate to the icons page/section, and copy the node IDs from the URL (`?node-id=X-Y` → `"X:Y"` format)

---

### Issue: `tokenVariableSyntaxAndDescriptionSnippet.js` shows wrong CSS variable names
**Cause:** `TOKEN_PREFIX` or collection `prefix` settings in config are wrong  
**Fix:** Verify `cssTokenPrefix` and each collection's `prefix` setting in `scripts.config.mjs`

---

### Issue: Dev resources sync deletes and recreates everything on every run
**Cause:** Storybook URL changed (e.g., deployment URL updated)  
**Fix:** Update `STORYBOOK_URL` in `devResources.mjs`. The first run after a URL change will delete all old entries and create new ones — this is expected behavior. Increase `batchDeleteSize` temporarily if you have many components.

---

### Issue: Plugin-generated `tokens.json` doesn't work with `app.mjs --skip-rest-api`
**Cause:** Namespace mismatch — plugin uses `"org.sds"`, `app.mjs` uses `"com.figma.sds"`  
**Fix:** Update `NAMESPACE` in `tokens/figma-plugin-token-json/code.js` to match `tokenNamespace` in `scripts.config.mjs`

---

### Issue: `FIGMA_FILE_KEY` not found in `.env`
**Cause:** `.env` file doesn't exist or has wrong variable name  
**Fix:**
```bash
cp .env-rename .env
# Edit .env and add your values
```

---

## 12. Quick-Start Checklist

Use this checklist when setting up the scripts in a new project for the first time.

### Prerequisites
- [ ] Node.js 18+ installed (`node --version`)
- [ ] Figma personal access token created with required scopes
- [ ] Figma file key identified (from file URL)

### Initial Setup
- [ ] Copy `scripts/` directory to new project
- [ ] Copy `.env-rename` to `.env` and fill in `FIGMA_ACCESS_TOKEN` and `FIGMA_FILE_KEY`
- [ ] Verify `.env` is in `.gitignore`
- [ ] Create `scripts/scripts.config.mjs` from the template in Section 10
- [ ] Update `cssTokenPrefix` to your design system's prefix (e.g., `"myapp-"`)
- [ ] Update `tokenNamespace` to your org's namespace (e.g., `"com.myorg.myapp"`)
- [ ] Update `outputDir` to match your project's `src` directory location
- [ ] Update collection names to match your Figma variable collections
- [ ] Update color scheme mode names to match your Figma modes
- [ ] Update `rootTraverseIds` to your Figma icons page/section node IDs
- [ ] Update icon output paths to match your project's directory structure
- [ ] Update `componentImport` to your icon wrapper component's import path
- [ ] Update `figmaUrlConstant` to match your `figma.config.json` key
- [ ] Update `sizeEnum` to match your Figma icon size variants
- [ ] Update `NAMESPACE` in `tokens/figma-plugin-token-json/code.js` to match config
- [ ] Update `FILE_URL` in `icons/figma-plugin-icons-tsx/code.js` to your Figma file URL
- [ ] Create `scripts/dev-resources/devResources.mjs` from the template in Section 10
- [ ] Update `STORYBOOK_URL` in `devResources.mjs`
- [ ] Add all component-to-story mappings in `devResources.mjs`
- [ ] Add npm scripts to `package.json`

### Verification
- [ ] Run `npm run script:tokens` (offline) — verify `src/theme.css` is generated
- [ ] Run `npm run script:tokens:rest` — verify `tokens.json` and `styles.json` are updated
- [ ] Run `npm run script:icons` (offline) — verify icon TSX files are generated
- [ ] Run `npm run script:icons:rest` — verify icons are fetched from Figma
- [ ] Run `npm run script:dev-resources` — verify Figma dev resources are synced
- [ ] Test `exportComponentJSON.js` in Figma console — verify JSON output is correct
- [ ] Test `importComponentJSON.js` in Figma console — verify descriptions are updated

### Ongoing Maintenance
- [ ] When Figma collections change: update `scripts.config.mjs` collections, re-run tokens pipeline
- [ ] When new icons are added to Figma: run `npm run script:icons:rest`
- [ ] When Storybook URL changes: update `devResources.mjs`, run `npm run script:dev-resources`
- [ ] When new components are added: add entries to `devResources.mjs` and `figma.config.json`
- [ ] Periodically verify `tokens/figma-plugin-token-json/code.js` NAMESPACE matches config

---

*End of Scripts Portability Analysis & Multi-Project Integration Guide*