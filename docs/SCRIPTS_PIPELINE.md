# Scripts Pipeline Diagram

Visual overview of how the `scripts/` directory connects Figma to the codebase.

## Full Pipeline

```mermaid
graph TD
    A[Figma File] -->|Variables API| B[scripts/tokens/app.mjs]
    A -->|Files API + Images API| C[scripts/icons/app.mjs]
    A -->|Dev Resources API| D[scripts/dev-resources/app.mjs]
    A[Figma File] -->|JS Console| E[scripts/component-metadata/exportComponentJSON.js]

    B -->|writes| F[src/theme.css]
    C -->|writes| G[src/ui/icons/*.tsx]
    C -->|writes| H[src/ui/icons/index.ts]
    C -->|writes| I[src/figma/icons/Icons.figma.tsx]
    D -->|updates dev resources| A

    F --> J[React Components consume CSS vars]
    G --> J
    H --> J
    I -->|npx figma connect publish| A

    E -->|edit locally| K[scripts/component-metadata/components.json]
    K -->|scripts/component-metadata/importComponentJSON.js| A
```

## Trigger Map — When to Run Each Script

| Figma change | Command to run |
|---|---|
| Color, spacing, or typography variable updated | `npm run script:tokens:rest` |
| Icon added or modified | `npm run script:icons:rest` |
| New component added to Storybook | Edit `devResources.mjs`, then `npm run script:dev-resources` |
| Storybook deployment URL changed | Edit `STORYBOOK_URL` in `devResources.mjs`, then `npm run script:dev-resources` |
| Component descriptions need bulk editing | Console scripts in `scripts/component-metadata/` |
| After icons or Code Connect files change | `npx figma connect publish` |

## Recommended Initial Setup Order

```mermaid
graph LR
    S1[1. npm run script:tokens:rest] --> S2[2. npm run script:icons:rest]
    S2 --> S3[3. npx figma connect publish]
    S3 --> S4[4. npm run script:dev-resources]
    S4 --> S5[5. component-metadata console scripts - optional]
```

## Plugin Fallback Path

When the Variables REST API is unavailable, use the bundled Figma plugins instead:

| Script | Plugin folder | What to copy |
|---|---|---|
| `npm run script:tokens` | `scripts/tokens/figma-plugin-styles-json/` | Textarea output → `scripts/tokens/styles.json` |
| `npm run script:icons` | `scripts/icons/figma-plugin-icons-tsx/` | Textarea 1 → `scripts/icons/icons-index.txt`, Textarea 2 → `scripts/icons/icons.json` |

Run the scripts **without** the `:rest` suffix after copying plugin output to skip the API call and process the cached files directly.

## Environment Variables Required

| Variable | Where to set | Required Figma API Scopes |
|---|---|---|
| `FIGMA_ACCESS_TOKEN` | `.env` | File Read + Variables + Dev Resources Write + Code Connect |
| `FIGMA_FILE_KEY` | `.env` | Alphanumeric key from your Figma file URL |

Copy [`.env-rename`](../.env-rename) to `.env` and fill in both values before running any script.