# Complete Breakdown of the `scripts/` Directory

---

## 🗺️ The Big Picture First

This repository has **two worlds** that need to stay in sync:
1. **Figma** — where designers work with colors, typography, icons, and components
2. **React/CSS** — where developers build the actual UI

The scripts are the **bridges** between these two worlds. They automate the tedious, error-prone work of manually copying values from Figma into code.

---

## Script 1: `scripts/tokens/` — The Design Token Translator

### 📖 WHAT IT DOES (Plain English)

Imagine Figma as a giant paint store where a designer has carefully organized thousands of colors, font sizes, spacing values, and shadow effects into labeled buckets. The tokens script is like a robot that walks through that paint store, reads every label, and automatically writes them all into a single CSS file your app can use.

The end result is [`src/theme.css`](src/theme.css) — a file full of CSS custom properties like `--sds-color-text-default-default`, `--sds-size-space-400`, `--sds-typography-body-size-medium`. Every component uses these variables instead of hardcoded values, so if a designer changes a color in Figma and you run this script, the entire app updates automatically.

**Analogy:** It's like a live menu board at a restaurant. The kitchen (Figma) decides the prices, and the script is the person who updates the board (`theme.css`) so customers (components) always see the current prices.

### ⚙️ HOW IT WORKS (Technical Deep Dive)

The system has two main files working together:

**[`scripts/tokens/fromFigma.mjs`](scripts/tokens/fromFigma.mjs)** — The Figma API client:
- [`getFileStyles(fileKey)`](scripts/tokens/fromFigma.mjs:11) — Calls `GET https://api.figma.com/v1/files/{fileKey}` and traverses the entire document tree looking for nodes that use text styles or effect styles. Extracts font properties (family, size, weight, style) and effect properties (shadows, blurs) with their bound variables.
- [`getFileVariables(fileKey, namespace)`](scripts/tokens/fromFigma.mjs:30) — Calls `GET https://api.figma.com/v1/files/{fileKey}/variables/local` and converts Figma's variable collections into the **W3C Design Token Community Group** format (the `$type`, `$value`, `$extensions` structure you see in [`scripts/tokens/tokens.json`](scripts/tokens/tokens.json)).

**[`scripts/tokens/app.mjs`](scripts/tokens/app.mjs)** — The processor:

1. **Data acquisition** (lines 86–91): Either fetches fresh data from Figma API and saves to [`scripts/tokens/styles.json`](scripts/tokens/styles.json) and [`scripts/tokens/tokens.json`](scripts/tokens/tokens.json), or reads those cached files directly.

2. **Token processing** via [`processTokenJSON()`](scripts/tokens/app.mjs:124): Iterates over the [`COLLECTION_DATA`](scripts/tokens/app.mjs:22) configuration object which defines 5 variable collections:
   - `color_primitives` — raw hex color values (brand, gray, green, red, etc.)
   - `color` — semantic colors that reference primitives, with light/dark modes (`sds_light`, `sds_dark`)
   - `size` — spacing, radius, blur, depth, stroke values
   - `typography_primitives` — font families, scale steps, weight values
   - `typography` — semantic typography tokens (title-hero, body, code, etc.)

3. **Tree traversal** via [`traverse()`](scripts/tokens/app.mjs:294): Recursively walks the W3C token JSON tree. When it finds a `$value` node, it:
   - Resolves variable references like `{@color_primitives.Gray.900}` into `var(--sds-color-gray-900)` via [`valueToCSS()`](scripts/tokens/app.mjs:399)
   - Converts pixel numbers to `rem` values (divides by 16)
   - Handles font family strings by appending fallback stacks (`sans-serif`, `monospace`, etc.)
   - Tracks which Figma variable ID corresponds to each CSS property

4. **CSS generation**: Builds the CSS file string with:
   - `:root {}` blocks for default modes
   - `@media (prefers-color-scheme: dark) { :root {} }` for dark mode
   - Named theme classes like `.sds-scheme-color-sds` for explicit theme switching

5. **Style processing** via [`processStyleJSON()`](scripts/tokens/app.mjs:438): Converts Figma text styles into `--sds-font-*` shorthand properties and effect styles into `--sds-effects-shadows-*`, `--sds-effects-filter-*`, `--sds-effects-backdrop-filter-*` variables.

6. **Bonus output**: Generates `scripts/tokens/tokenVariableSyntaxAndDescriptionSnippet.js` — a JavaScript snippet you can paste into Figma's console to update every variable's "Code Syntax" field to show the correct `var(--sds-*)` CSS property name.

**The Figma Plugin Alternative** ([`scripts/tokens/figma-plugin-styles-json/code.js`](scripts/tokens/figma-plugin-styles-json/code.js)):
This is a Figma plugin (installable in Development mode) that runs *inside* Figma. It uses the Figma Plugin API (not the REST API) to read local effect styles, paint styles, and text styles, then displays the JSON in a textarea. You copy that output and paste it into [`scripts/tokens/styles.json`](scripts/tokens/styles.json). This is the workaround for organizations that don't have access to the Variables REST API (which requires a paid Figma plan).

### 🚀 HOW TO USE IT

**Prerequisites:**
1. Copy [`.env-rename`](.env-rename) to `.env`
2. Set `FIGMA_ACCESS_TOKEN` — needs **File Read** and **Variables** scopes
3. Set `FIGMA_FILE_KEY` — the key from your Figma file URL (e.g., `J0KLPKXiONDRssXD1AX9Oi`)

**Option A — Full REST API (recommended when you have Variables API access):**
```bash
npm run script:tokens:rest
```
Fetches fresh data from Figma, saves it to the JSON cache files, then generates [`src/theme.css`](src/theme.css).

**Option B — Skip REST API (use cached JSON files):**
```bash
npm run script:tokens
```
Skips the Figma API call and processes the existing [`scripts/tokens/tokens.json`](scripts/tokens/tokens.json) and [`scripts/tokens/styles.json`](scripts/tokens/styles.json) files directly. Useful when:
- You don't have Variables API access
- You want to test processing changes without hitting the API
- You've manually edited the JSON files

**Option C — Plugin workflow (no Variables API access):**
1. Install the plugin from [`scripts/tokens/figma-plugin-styles-json/`](scripts/tokens/figma-plugin-styles-json/) in Figma Development mode
2. Run the plugin in your Figma file
3. Copy the textarea output into [`scripts/tokens/styles.json`](scripts/tokens/styles.json)
4. Run `npm run script:tokens`

**Bonus — Update Figma variable code syntax:**
After running the script, open Figma's developer console (Plugins → Development → Open Console) and paste the contents of the generated `tokenVariableSyntaxAndDescriptionSnippet.js` to update all variable Code Syntax fields.

### 🔗 HOW IT CONNECTS TO THE BIGGER PICTURE

This is the **foundation** of the entire design system. Every component uses CSS variables from [`src/theme.css`](src/theme.css). If you change a color in Figma and don't run this script, the code won't reflect the change. It does **not** interact with Code Connect or [`figma.config.json`](figma.config.json) directly — it's purely about design values (colors, sizes, typography), not component structure or props.

---

## Script 2: `scripts/icons/` — The Icon Factory

### 📖 WHAT IT DOES (Plain English)

Imagine you have 200 hand-drawn icons in Figma. Normally, you'd have to export each one as SVG, clean up the code, wrap it in a React component, add TypeScript types, create a Code Connect doc for each one, and update the index file — all by hand. That's hundreds of repetitive steps.

The icons script does all of that automatically. It visits Figma, finds every icon, downloads each one as SVG, converts it into a proper React component, and wires up Code Connect so designers see the correct component in Figma's Dev Mode.

**Analogy:** It's like a photocopier that also automatically labels, files, and catalogs every document it copies.

### ⚙️ HOW IT WORKS (Technical Deep Dive)

**[`scripts/icons/app.mjs`](scripts/icons/app.mjs)** orchestrates everything:

1. **Navigation** (lines 119–148): Starts at the Figma document root and follows the path defined in [`ROOT_TRAVERSE_IDS`](scripts/icons/app.mjs:12) (`["7809:18809", "522:12152"]` — Page ID → Section ID) to find the parent node containing all icons.

2. **Icon discovery**: For each child of the parent node:
   - If it's a `COMPONENT_SET` (icon with size variants), finds the child matching `ICON_VARIANT_NAME = "Size=16"` for the SVG export
   - If it's a plain `COMPONENT`, uses it directly
   - Generates the React component name: `"Icon" + PascalCase(componentName)` (e.g., `"Heart"` → `"IconHeart"`)
   - Stores the component set ID (used for Code Connect `node-id`)

3. **SVG export** via [`getSVGImages()`](scripts/icons/app.mjs:96): Calls `GET https://api.figma.com/v1/images/{fileKey}?format=svg&ids={nodeIds}` to get S3 URLs for all icon SVGs simultaneously.

4. **10-second wait** (line 155): Figma's image export is asynchronous — the S3 URLs are generated but the files may not be ready yet.

5. **SVG processing** via [`processNodeId()`](scripts/icons/app.mjs:196): For each icon:
   - Fetches the raw SVG from S3
   - Strips the `<svg>` wrapper tag (the `Icon` component provides its own)
   - Converts kebab-case SVG attributes to camelCase for JSX (`stroke-width` → `strokeWidth`)
   - Replaces hardcoded colors with CSS variables: `stroke="#000"` → `stroke="var(--svg-stroke-color)"`, `fill="#fff"` → `fill="var(--svg-fill-color)"`
   - Wraps in the `Icon` component: `<Icon {...props}>{cleanSvg}</Icon>`
   - Generates the Code Connect doc string using `<FIGMA_ICONS_BASE>?node-id={componentSetId}`

6. **Retry logic** (lines 163–190): Failed downloads (S3 not ready) are retried once.

7. **File writing** (lines 44–65):
   - Each icon → `src/ui/icons/IconName.tsx`
   - Index file → [`src/ui/icons/index.ts`](src/ui/icons/IconActivity.tsx)
   - Code Connect docs → [`src/figma/icons/Icons.figma.tsx`](src/figma/icons/Icons.figma.tsx)

**The Figma Plugin Alternative** ([`scripts/icons/figma-plugin-icons-tsx/code.js`](scripts/icons/figma-plugin-icons-tsx/code.js)):
Runs inside Figma, finds all `COMPONENT_SET` nodes on the current page, exports each at 16px width as SVG, and displays two textareas: one with the index exports, one with the JSON data array. You copy these into the cache files and run `npm run script:icons`.

### 🚀 HOW TO USE IT

**Prerequisites:**
- Same `.env` setup as tokens script
- Token needs **File Read** scope

**Option A — Full REST API:**
```bash
npm run script:icons:rest
```
Fetches fresh icon data from Figma, generates all React components, updates the index, and regenerates the Code Connect file. **Note:** Takes ~15+ seconds due to the S3 wait.

**Option B — Use cached data:**
```bash
npm run script:icons
```
Skips the Figma API call and uses the existing [`scripts/icons/icons.json`](scripts/icons/icons.json), [`scripts/icons/icons-index.txt`](scripts/icons/icons-index.txt), and [`scripts/icons/Icons.figma.txt`](scripts/icons/Icons.figma.txt) files.

**Option C — Plugin workflow:**
1. Open your Figma file and navigate to the icons page
2. Install the plugin from [`scripts/icons/figma-plugin-icons-tsx/`](scripts/icons/figma-plugin-icons-tsx/) in Development mode
3. Run the plugin
4. Copy the first textarea content into [`scripts/icons/icons-index.txt`](scripts/icons/icons-index.txt)
5. Copy the second textarea content into [`scripts/icons/icons.json`](scripts/icons/icons.json)
6. Run `npm run script:icons`

**After running:** You still need to publish Code Connect for the icons to appear in Figma Dev Mode:
```bash
npx figma connect publish
```

### 🔗 HOW IT CONNECTS TO THE BIGGER PICTURE

The icons script is the **only automated way** to keep the icon library in sync. It touches three things simultaneously:
1. **React components** (`src/ui/icons/*.tsx`) — the actual usable icons
2. **TypeScript index** (`src/ui/icons/index.ts`) — the barrel export
3. **Code Connect** ([`src/figma/icons/Icons.figma.tsx`](src/figma/icons/Icons.figma.tsx)) — the Figma ↔ code mapping

After running this script, you must run `npx figma connect publish` to push the Code Connect docs to Figma. The `<FIGMA_ICONS_BASE>` token in the generated Code Connect file is resolved via [`figma.config.json`](figma.config.json:24).

---

## Script 3: `scripts/dev-resources/` — The Storybook Link Manager

### 📖 WHAT IT DOES (Plain English)

In Figma's Dev Mode, when a developer inspects a component, they can see "Dev Resources" — links to external documentation, Storybook stories, or anything else. Normally, you'd have to manually add these links to every single component in Figma, one by one. If you ever change your Storybook URL, you'd have to update hundreds of links by hand.

This script automates that entirely. You define a configuration file that says "this Figma component should link to this Storybook story," and the script syncs Figma to match that configuration — adding missing links, removing outdated ones, and leaving unchanged ones alone.

**Analogy:** It's like a librarian who maintains a card catalog. You give them a master list of which books should be on which shelves, and they go through the library, add missing cards, remove outdated ones, and leave the correct ones untouched.

### ⚙️ HOW IT WORKS (Technical Deep Dive)

**[`scripts/dev-resources/devResources.mjs`](scripts/dev-resources/devResources.mjs)** — The configuration:
A plain JavaScript object mapping `<FIGMA_TOKEN>` keys to arrays of `{name, url}` objects. The `STORYBOOK_URL` constant at the top makes it easy to change the base URL in one place. Each key corresponds to a Figma component token defined in [`figma.config.json`](figma.config.json).

**[`scripts/dev-resources/app.mjs`](scripts/dev-resources/app.mjs)** — The sync engine:

1. **Node ID resolution** (lines 26–35): Reads [`figma.config.json`](figma.config.json)'s `documentUrlSubstitutions` to find the actual Figma node IDs. Parses the `node-id` query parameter from each URL. This is clever reuse — the same URL registry used for Code Connect is also used here, avoiding a separate configuration file.

2. **Fetch existing** via [`getDevResources()`](scripts/dev-resources/app.mjs:205): Calls `GET https://api.figma.com/v1/files/{fileKey}/dev_resources` to get all current dev resources in the file, keyed by node ID.

3. **Diff calculation** (lines 65–97): For each component in the configuration:
   - Builds a map of desired resources (keyed by URL)
   - Compares against existing resources
   - If a resource exists with the same URL **and** same name → skip (no change needed)
   - If a resource exists but name changed → queue for deletion + creation
   - If a resource doesn't exist → queue for creation
   - If an existing resource isn't in the config → queue for deletion

4. **Batched deletion** via [`deleteDevResources()`](scripts/dev-resources/app.mjs:147): Deletes in batches of 10 with 2000ms between batches to avoid rate limiting. The Figma API only has a per-resource DELETE endpoint (no bulk delete).

5. **Bulk creation** via [`createDevResources()`](scripts/dev-resources/app.mjs:116): Calls `POST https://api.figma.com/v1/dev_resources` with all new resources in a single request.

6. **Report**: Logs `Possible: X • New: Y • Deleted: Z` to show what changed.

### 🚀 HOW TO USE IT

**Prerequisites:**
- Same `.env` setup
- Token needs **Dev Resources: Write** scope (a separate scope you must enable when creating your Figma API token)

**Run it:**
```bash
npm run script:dev-resources
```

**To add a new component's Storybook link:**
1. Open [`scripts/dev-resources/devResources.mjs`](scripts/dev-resources/devResources.mjs)
2. Add an entry:
   ```js
   "<FIGMA_YOUR_COMPONENT>": [{ name: "YourComponent - Storybook", url: `${STORYBOOK_URL}your-story-path` }],
   ```
3. Make sure `<FIGMA_YOUR_COMPONENT>` exists in [`figma.config.json`](figma.config.json)'s `documentUrlSubstitutions`
4. Run `npm run script:dev-resources`

**To update the Storybook base URL** (e.g., you deployed to a new domain):
1. Change `STORYBOOK_URL` at the top of [`scripts/dev-resources/devResources.mjs`](scripts/dev-resources/devResources.mjs:1)
2. Run `npm run script:dev-resources`
3. The script detects all URLs changed, deletes the old ones, and creates new ones

### 🔗 HOW IT CONNECTS TO THE BIGGER PICTURE

This script is the **only one that directly modifies the Figma file** (via the API). It also reuses [`figma.config.json`](figma.config.json) at runtime to resolve token keys to node IDs — one source of truth for all Figma component URLs. It's independent of Code Connect publishing — you can run it at any time, and it doesn't affect what developers see in the Code panel (only the Dev Resources panel).

---

## Script 4: `scripts/component-metadata/` — The Description Bulk Editor

### 📖 WHAT IT DOES (Plain English)

Every Figma component can have a description — a short text that explains what the component is for. Writing these descriptions one by one in Figma's UI is tedious when you have hundreds of components. This script lets you export all component descriptions to a JSON file, edit them in your code editor (with find-and-replace, bulk editing, etc.), and then import them all back into Figma in one shot.

**Analogy:** It's like exporting all your contacts from your phone to a spreadsheet, editing them in Excel, and importing them back — instead of editing each contact one by one on your phone.

### ⚙️ HOW IT WORKS (Technical Deep Dive)

Unlike the other scripts, these are **not Node.js scripts** — they run directly in **Figma's JavaScript console** (the browser-like dev tools inside the Figma desktop app).

**[`scripts/component-metadata/exportComponentJSON.js`](scripts/component-metadata/exportComponentJSON.js)**:
- Uses `figma.root.children` to iterate over all pages
- On each page, calls `findAllWithCriteria({ types: ["COMPONENT_SET", "COMPONENT"] })` to find all components
- Filters out variants (children of component sets) with `.filter((a) => a.parent.type !== "COMPONENT_SET")`
- For each top-level component, builds an object with:
  - `id` — Figma node ID
  - `page` — page name (title-cased)
  - `name` — component name (title-cased)
  - `constant` — the `<FIGMA_PAGE_COMPONENT>` token format (matching `figma.config.json` naming)
  - `description` — existing description split into paragraphs
- Returns a keyed object using `item.key` (the component's stable key, not the node ID)

**[`scripts/component-metadata/importComponentJSON.js`](scripts/component-metadata/importComponentJSON.js)**:
- Expects you to paste the edited JSON as the value of `const json = {}`
- Iterates all pages (with `loadAsync()` to ensure lazy-loaded pages are available)
- For each component, looks up its key in the JSON
- Sets `item.description` to the joined description paragraphs

### 🚀 HOW TO USE IT

**No npm script** — these run in Figma's console directly.

**Export workflow:**
1. Open your Figma file in the desktop app
2. Open the developer console: **Plugins → Development → Open Console**
3. Copy the entire contents of [`scripts/component-metadata/exportComponentJSON.js`](scripts/component-metadata/exportComponentJSON.js)
4. Paste into the console and press Enter
5. Right-click the result object → "Copy as object" (or use `copy()` in the console)
6. Paste into [`scripts/component-metadata/components.json`](scripts/component-metadata/components.json)

**Edit descriptions:**
- Open `components.json` in your editor
- Find the components you want to update
- Edit the `description` array (each string becomes a paragraph separated by double newlines)

**Import workflow:**
1. Open [`scripts/component-metadata/importComponentJSON.js`](scripts/component-metadata/importComponentJSON.js)
2. Replace `const json = {};` with `const json = {/* paste your edited JSON here */};`
3. Copy the entire file contents
4. Paste into Figma's console and press Enter

### 🔗 HOW IT CONNECTS TO THE BIGGER PICTURE

This is the most **manual** of all the scripts — a quality-of-life tool for design system maintainers, not part of the automated sync pipeline. It doesn't interact with Code Connect, `theme.css`, or any other script. The `constant` field it generates (like `<FIGMA_BUTTONS_BUTTON>`) follows the same naming convention as [`figma.config.json`](figma.config.json)'s `documentUrlSubstitutions`, which is useful for cross-referencing.

---

## 🔄 The Complete Pipeline — Recommended Workflow

### Full Pipeline Diagram

```mermaid
graph TD
    A[Figma File] -->|Variables API| B[scripts/tokens/app.mjs]
    A -->|Files API + Images API| C[scripts/icons/app.mjs]
    A -->|Dev Resources API| D[scripts/dev-resources/app.mjs]
    A -->|JS Console| E[scripts/component-metadata/exportComponentJSON.js]

    B -->|writes| F[src/theme.css]
    C -->|writes| G[src/ui/icons/*.tsx]
    C -->|writes| H[src/ui/icons/index.ts]
    C -->|writes| I[src/figma/icons/Icons.figma.tsx]
    D -->|updates Figma| A

    F --> J[React Components use CSS vars]
    G --> J
    H --> J
    I -->|npx figma connect publish| A

    E -->|edit| K[components.json]
    K -->|importComponentJSON.js| A
```


### Recommended Order for Initial Setup

**Step 1 — Tokens (foundation):**
```bash
npm run script:tokens:rest
```
Generates [`src/theme.css`](src/theme.css). Do this first because everything else depends on these CSS variables being correct.

**Step 2 — Icons (component library):**
```bash
npm run script:icons:rest
```
Generates all icon React components and their Code Connect docs.

**Step 3 — Publish Code Connect (Figma integration):**
```bash
npx figma connect publish
```
Pushes all Code Connect docs (including the freshly generated icons) to Figma. This is the step you already know how to do.

**Step 4 — Dev Resources (developer experience):**
```bash
npm run script:dev-resources
```
Attaches Storybook links to every component in Figma's Dev Mode.

**Step 5 — Component Descriptions (optional, as needed):**
Run [`exportComponentJSON.js`](scripts/component-metadata/exportComponentJSON.js) in Figma's console, edit descriptions, run [`importComponentJSON.js`](scripts/component-metadata/importComponentJSON.js) back.

### Ongoing Maintenance Triggers

| When this happens in Figma... | Run this script |
|---|---|
| Designer changes a color, spacing, or typography variable | `npm run script:tokens:rest` |
| Designer adds or modifies an icon | `npm run script:icons:rest` |
| You add a new component to Storybook | Edit `devResources.mjs`, then `npm run script:dev-resources` |
| You change your Storybook deployment URL | Edit `STORYBOOK_URL` in `devResources.mjs`, then `npm run script:dev-resources` |
| You want to bulk-edit component descriptions | Console scripts in `component-metadata/` |
| After icons or Code Connect changes | `npx figma connect publish` |

### Environment Variables Summary

Your [`.env`](.env-rename) file needs:

| Variable | Used By | Required Figma API Scopes |
|---|---|---|
| `FIGMA_ACCESS_TOKEN` | All scripts | File Read + Variables + Dev Resources Write + Code Connect |
| `FIGMA_FILE_KEY` | All scripts | (from your Figma file URL) |

The `FIGMA_FILE_KEY` is the alphanumeric string in your Figma file URL: `figma.com/design/`**`J0KLPKXiONDRssXD1AX9Oi`**`/...`

### The "Offline" / Plugin Fallback Path

If your Figma organization doesn't have access to the Variables REST API (requires a paid plan), you can use the included Figma plugins as a manual alternative:

| Script | Plugin Location | What you copy |
|---|---|---|
| `script:tokens` | [`scripts/tokens/figma-plugin-styles-json/`](scripts/tokens/figma-plugin-styles-json/) | Textarea output → [`scripts/tokens/styles.json`](scripts/tokens/styles.json) |
| `script:icons` | [`scripts/icons/figma-plugin-icons-tsx/`](scripts/icons/figma-plugin-icons-tsx/) | Two textareas → [`scripts/icons/icons-index.txt`](scripts/icons/icons-index.txt) and [`scripts/icons/icons.json`](scripts/icons/icons.json) |

After copying the plugin output, run the scripts **without** `:rest` suffix (`npm run script:tokens` and `npm run script:icons`) to process the cached files without making API calls.