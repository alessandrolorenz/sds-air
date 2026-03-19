# SDS Project Documentation

Welcome to the Simple Design System (SDS) comprehensive documentation. This documentation suite provides everything you need to understand, maintain, and extend the project.

## 📚 Documentation Overview

This documentation is organized into four main guides:

### 1. [Project Structure and Relationships](./PROJECT_STRUCTURE.md)
**Purpose**: Understand the complete architecture and how everything fits together

**What you'll learn:**
- High-level system architecture with visual diagrams
- Complete directory structure and organization
- Component hierarchy and relationships
- Data flow patterns and state management
- Module dependencies and import paths
- Integration points with Figma and build tools

**When to use:**
- Starting work on the project
- Understanding how components relate to each other
- Planning new features or refactoring
- Onboarding new team members
- Debugging integration issues

### 2. [Project Standards](./PROJECT_STANDARDS.md)
**Purpose**: Follow consistent coding practices and conventions

**What you'll learn:**
- Coding standards and TypeScript configuration
- Naming conventions for files, variables, and components
- Code formatting and style guidelines
- Architectural patterns and design principles
- Error handling approaches
- Testing methodologies
- Documentation requirements
- Version control practices
- Framework-specific conventions (React Aria, Figma Code Connect)

**When to use:**
- Writing new code
- Reviewing pull requests
- Establishing team conventions
- Ensuring code quality and consistency
- Resolving style debates

### 3. [Component Creation Guide](./COMPONENT_CREATION_GUIDE.md)
**Purpose**: Step-by-step instructions for creating new components

**What you'll learn:**
- How to create primitive components
- How to create composition components
- How to create data providers
- Adding Figma Code Connect integration
- Adding Storybook stories
- Complete working examples (Badge component)
- Testing procedures and checklists

**When to use:**
- Creating new UI components
- Adding new data providers
- Integrating with Figma
- Writing Storybook documentation
- Following the established patterns

### 4. [Figma Code Connect Troubleshooting](./FIGMA_CODE_CONNECT_TROUBLESHOOTING.md)
**Purpose**: Resolve common Figma Code Connect integration issues

**What you'll learn:**
- Node ID format conversion (colons to hyphens)
- Property mapping validation errors and solutions
- URL substitution configuration best practices
- Component type identification (static vs dynamic)
- Validation and testing strategies
- Common pitfalls and how to avoid them

**When to use:**
- Setting up Figma Code Connect for new components
- Debugging validation errors
- Understanding property mapping failures
- Converting Figma API data to URL format
- Troubleshooting connection issues

---

## 🚀 Quick Start

### For New Developers

1. **Start here**: Read the [Project Structure](./PROJECT_STRUCTURE.md) overview section
2. **Then review**: [Project Standards](./PROJECT_STANDARDS.md) naming conventions and coding standards
3. **When building**: Use the [Component Creation Guide](./COMPONENT_CREATION_GUIDE.md) as a reference

### For Experienced Developers

- **Need architecture info?** → [Project Structure](./PROJECT_STRUCTURE.md)
- **Need coding conventions?** → [Project Standards](./PROJECT_STANDARDS.md)
- **Creating a component?** → [Component Creation Guide](./COMPONENT_CREATION_GUIDE.md)

---

## 📖 Documentation Structure

```
docs/
├── README.md                                    # This file - Documentation index
├── PROJECT_STRUCTURE.md                         # Architecture and relationships
├── PROJECT_STANDARDS.md                         # Coding standards and conventions
├── COMPONENT_CREATION_GUIDE.md                  # Step-by-step component creation
└── FIGMA_CODE_CONNECT_TROUBLESHOOTING.md        # Figma integration troubleshooting
```

---

## 🎯 Common Tasks

### Understanding the Codebase

**Task**: I need to understand how the project is organized
- **Read**: [Project Structure - Directory Structure](./PROJECT_STRUCTURE.md#directory-structure)
- **See**: [Project Structure - High-Level Architecture](./PROJECT_STRUCTURE.md#high-level-architecture)

**Task**: I need to understand how components relate to each other
- **Read**: [Project Structure - Component Hierarchy](./PROJECT_STRUCTURE.md#component-hierarchy)
- **See**: [Project Structure - Component Relationships](./PROJECT_STRUCTURE.md#component-relationships)

**Task**: I need to understand the data flow
- **Read**: [Project Structure - Data Flow Architecture](./PROJECT_STRUCTURE.md#data-flow-architecture)
- **See**: [Project Structure - Data Layer Structure](./PROJECT_STRUCTURE.md#data-layer-structure)

### Writing Code

**Task**: I need to name a new component
- **Read**: [Project Standards - Naming Conventions](./PROJECT_STANDARDS.md#naming-conventions)

**Task**: I need to know the CSS class naming pattern
- **Read**: [Project Standards - CSS Classes](./PROJECT_STANDARDS.md#css-classes)

**Task**: I need to understand the component structure pattern
- **Read**: [Project Standards - Component Structure](./PROJECT_STANDARDS.md#component-structure)

**Task**: I need to use design tokens
- **Read**: [Project Standards - CSS Custom Properties](./PROJECT_STANDARDS.md#css-custom-properties)

### Creating Components

**Task**: I need to create a new primitive component
- **Follow**: [Component Creation Guide - Creating a Primitive Component](./COMPONENT_CREATION_GUIDE.md#creating-a-primitive-component)

**Task**: I need to create a composition component
- **Follow**: [Component Creation Guide - Creating a Composition Component](./COMPONENT_CREATION_GUIDE.md#creating-a-composition-component)

**Task**: I need to create a data provider
- **Follow**: [Component Creation Guide - Creating a Data Provider](./COMPONENT_CREATION_GUIDE.md#creating-a-data-provider)

**Task**: I need to add Figma Code Connect
- **Follow**: [Component Creation Guide - Adding Figma Code Connect](./COMPONENT_CREATION_GUIDE.md#adding-figma-code-connect)

**Task**: I need to add Storybook stories
- **Follow**: [Component Creation Guide - Adding Storybook Stories](./COMPONENT_CREATION_GUIDE.md#adding-storybook-stories)

### Troubleshooting Figma Integration

**Task**: I'm getting Figma Code Connect validation errors
- **Read**: [Figma Code Connect Troubleshooting - Property Mapping Validation Errors](./FIGMA_CODE_CONNECT_TROUBLESHOOTING.md#property-mapping-validation-errors)

**Task**: My node ID format is incorrect
- **Read**: [Figma Code Connect Troubleshooting - Node ID Format Issues](./FIGMA_CODE_CONNECT_TROUBLESHOOTING.md#node-id-format-issues)

**Task**: URL substitution isn't working
- **Read**: [Figma Code Connect Troubleshooting - URL Substitution Configuration](./FIGMA_CODE_CONNECT_TROUBLESHOOTING.md#url-substitution-configuration)

**Task**: I need to understand component types for mapping
- **Read**: [Figma Code Connect Troubleshooting - How to Identify Component Type](./FIGMA_CODE_CONNECT_TROUBLESHOOTING.md#how-to-identify-component-type)

### Following Standards

**Task**: I need to handle errors properly
- **Read**: [Project Standards - Error Handling](./PROJECT_STANDARDS.md#error-handling)

**Task**: I need to write commit messages
- **Read**: [Project Standards - Version Control Practices](./PROJECT_STANDARDS.md#version-control-practices)

**Task**: I need to document my code
- **Read**: [Project Standards - Documentation Requirements](./PROJECT_STANDARDS.md#documentation-requirements)

---

## 🔍 Key Concepts

### Design System Architecture

The SDS project follows a **layered architecture**:

```
Application Layer (Examples)
    ↓
Composition Layer (Complex components)
    ↓
Primitive Layer (Atomic components)
    ↓
Layout Layer (Structure)
    ↓
Design Tokens (CSS Variables)
```

Each layer builds on the one below it, creating a scalable and maintainable system.

### Component Types

1. **Primitives** (`src/ui/primitives/`)
   - Atomic, indivisible UI components
   - Examples: Button, Input, Badge
   - Cannot be broken down further

2. **Compositions** (`src/ui/compositions/`)
   - Complex arrangements of primitives
   - Examples: Hero, Panel, Header
   - Built from primitives and layouts

3. **Layout** (`src/ui/layout/`)
   - Structural components
   - Examples: Flex, Grid, Section
   - Provide positioning and structure

4. **Examples** (`src/examples/`)
   - Real-world usage demonstrations
   - Show how to combine components
   - Include data integration

### Data Management

The project uses a **Provider Pattern** for state management:

```
Component → Hook → Context → Provider → Service → API
```

Each feature (auth, pricing, products) follows this pattern consistently.

### Design Integration

The project integrates with Figma through:

1. **Design Tokens** - CSS variables generated from Figma
2. **Code Connect** - Links Figma components to React code
3. **Scripts** - Automated sync tools for tokens and icons

---

## 🛠️ Development Workflow

### Typical Development Flow

1. **Plan** - Review requirements and existing patterns
2. **Design** - Check Figma for design specifications
3. **Code** - Follow the Component Creation Guide
4. **Style** - Use design tokens from theme.css
5. **Connect** - Add Figma Code Connect (if applicable)
6. **Document** - Create Storybook story
7. **Test** - Verify functionality and accessibility
8. **Review** - Check against standards
9. **Commit** - Use conventional commit format

### Before Starting Development

- [ ] Read relevant documentation sections
- [ ] Review similar existing components
- [ ] Check available design tokens
- [ ] Understand the component hierarchy
- [ ] Plan the component structure

### Before Committing Code

- [ ] Code follows naming conventions
- [ ] TypeScript types are defined
- [ ] CSS uses design tokens
- [ ] Component is exported properly
- [ ] Documentation is added
- [ ] Code is tested
- [ ] ESLint passes
- [ ] Prettier formatted

---

## 📋 Checklists

### New Component Checklist

- [ ] Component file created (`ComponentName.tsx`)
- [ ] CSS file created (`componentname.css`)
- [ ] Types defined with JSDoc
- [ ] Exported from `index.ts`
- [ ] Figma Code Connect added (optional)
- [ ] Storybook story created (optional)
- [ ] Tested in browser
- [ ] Accessibility verified
- [ ] Documentation complete

### Code Review Checklist

- [ ] Follows naming conventions
- [ ] Uses design tokens (no hardcoded values)
- [ ] TypeScript strict mode compliant
- [ ] Proper error handling
- [ ] JSDoc comments present
- [ ] No console errors
- [ ] Accessibility considered
- [ ] Responsive behavior tested

---

## 🎓 Learning Path

### Week 1: Understanding
- Day 1-2: Read [Project Structure](./PROJECT_STRUCTURE.md)
- Day 3-4: Review [Project Standards](./PROJECT_STANDARDS.md)
- Day 5: Explore existing components in `src/ui/primitives/`

### Week 2: Practice
- Day 1-2: Follow [Component Creation Guide](./COMPONENT_CREATION_GUIDE.md) to create a simple component
- Day 3-4: Create a composition component
- Day 5: Add Figma Code Connect and Storybook story

### Week 3: Mastery
- Day 1-2: Create a data provider
- Day 3-4: Refactor an existing component
- Day 5: Review and improve documentation

---

## 🔗 External Resources

### Official Documentation
- [React Documentation](https://react.dev/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [React Aria Components](https://react-spectrum.adobe.com/react-aria/)
- [Figma Code Connect](https://github.com/figma/code-connect)
- [Storybook Documentation](https://storybook.js.org/docs)

### Design System Resources
- [Design Systems Handbook](https://www.designbetter.co/design-systems-handbook)
- [Component Encyclopedia](https://component.gallery/)
- [Accessibility Guidelines (WCAG)](https://www.w3.org/WAI/WCAG21/quickref/)

---

## 📞 Getting Help

### Documentation Issues
If you find errors or gaps in the documentation:
1. Check if the information exists in another section
2. Review the source code for clarification
3. Create an issue or pull request with improvements

### Code Questions
If you have questions about the code:
1. Review the relevant documentation section
2. Check existing components for patterns
3. Consult the team or create an issue

### Best Practices
When in doubt:
1. Follow existing patterns
2. Prioritize consistency over cleverness
3. Document your decisions
4. Ask for review

---

## 📝 Documentation Maintenance

### Keeping Documentation Current

This documentation should be updated when:
- New architectural patterns are introduced
- Coding standards change
- New component types are added
- Build processes are modified
- Integration points change

### Documentation Standards

All documentation should:
- Be clear and concise
- Include examples
- Use consistent formatting
- Link to related sections
- Stay synchronized with code

---

## 🎉 Summary

This documentation suite provides:

1. **[PROJECT_STRUCTURE.md](./PROJECT_STRUCTURE.md)** - The "what" and "how" of the architecture
2. **[PROJECT_STANDARDS.md](./PROJECT_STANDARDS.md)** - The "rules" and conventions
3. **[COMPONENT_CREATION_GUIDE.md](./COMPONENT_CREATION_GUIDE.md)** - The "step-by-step" instructions
4. **[FIGMA_CODE_CONNECT_TROUBLESHOOTING.md](./FIGMA_CODE_CONNECT_TROUBLESHOOTING.md)** - The "problem-solving" guide for Figma integration

Together, these documents ensure that the SDS project remains:
- **Consistent** - Following established patterns
- **Maintainable** - Easy to understand and modify
- **Scalable** - Ready for growth
- **Accessible** - Built with users in mind
- **Integrated** - Connected with design tools

Start with the section most relevant to your current task, and refer back as needed. Happy coding! 🚀