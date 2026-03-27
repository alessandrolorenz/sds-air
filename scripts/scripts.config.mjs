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
        settings: { prefix: "color" },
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
    // Format: ["pageId", "sectionId"] — find these in Figma URL ?node-id=X-Y
    // Convert "X-Y" format in URL to "X:Y" format here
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