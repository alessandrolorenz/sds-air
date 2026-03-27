# Design-to-Code Best Practices

## Introduction

Effective design-to-code workflows require careful preparation, clear communication, and systematic approaches. This guide presents best practices for translating Figma designs into production-ready code, ensuring high fidelity, maintainability, and efficiency.

---

## 1. Structure Figma Files for Better Code Generation

### Component Organization
- **Use components for repeated elements** such as buttons, cards, inputs, and navigation items
- **Link components to real code** using Code Connect to maintain consistency between design and implementation
- **Use clear, semantic names** for layers and components to improve code readability

### Design Tokens & Variables
- **Use Figma variables** for design tokens including:
  - Spacing systems
  - Color palettes
  - Border radius values
  - Typography scales
- This ensures consistency and makes it easier to maintain design systems

### Layout & Responsiveness
- **Use auto layout** for responsive designs that adapt to different screen sizes
- **Use annotations** to convey design intent and implementation details
- **Use dev resources** for comprehensive developer documentation

---

## 2. Write Effective Prompts

### Be Specific and Detailed
- **Specify framework or styling system** (e.g., React + Tailwind, Vue + CSS Modules)
- **Define codebase conventions** including:
  - File structure patterns
  - Naming conventions
  - Layout methodologies

### Provide Context
- **Define correct file paths** where code should be generated
- **Specify whether to add/modify existing files** or create new ones
- **Specify layout systems** to use (flexbox, grid, absolute positioning)

### Communication Approach
- **Treat prompts like briefing a teammate** - be clear, concise, and provide necessary context

---

## 3. Trigger Specific Tools

### Available Tools
- **`get_design_context`** - Provides structured React + Tailwind representation of designs
- **`get_variable_defs`** - Extracts variables and styles (color, spacing, typography)

### Best Practice
- **Be explicit about which tool to use** in your prompts to get the most relevant output

---

## 4. Add Custom Rules

### Define Standards
- **Specify which layout primitives to use** (e.g., Flexbox vs. Grid)
- **Define where component files belong** in your project structure
- **Establish component naming conventions** for consistency

### Code Quality Guidelines
- **Specify what should never be hardcoded** - always use design tokens
- **Always use design system components** when possible for consistency
- **Prioritize Figma fidelity** to maintain design integrity
- **Avoid hardcoded values** - reference design tokens instead

### Additional Requirements
- **Follow accessibility requirements** (WCAG compliance, semantic HTML, ARIA labels)
- **Add component documentation** for maintainability and team collaboration

---

## 5. Avoid Large Frames

### Optimize for Performance
- **Generate code for smaller sections** or individual components rather than entire pages
- **Reduce selection size** if tools are slow or stuck during generation
- **Keep context manageable** for better, more accurate results

### Benefits
- Faster generation times
- More accurate code output
- Easier to review and iterate
- Better tool performance

---

## Conclusion

Successful design-to-code workflows depend on proper preparation, clear communication, and adherence to best practices. By structuring Figma files thoughtfully, writing effective prompts, leveraging the right tools, establishing custom rules, and working with manageable scopes, teams can achieve high-fidelity implementations that maintain design integrity while producing clean, maintainable code.

Remember: the goal is not just to generate code, but to create a sustainable workflow that bridges design and development effectively.