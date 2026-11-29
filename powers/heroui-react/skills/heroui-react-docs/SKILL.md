---
name: "heroui-react-docs"
description: "Looks up HeroUI v3 (@heroui/react) component docs, props, examples, source code, CSS styles, and theme variables through the HeroUI MCP server. Use when building or styling UI with HeroUI, installing or upgrading HeroUI, or asking about HeroUI components and theming."
license: "MIT"
metadata:
  author: "pk"
  version: "1.0.0"
---

# HeroUI React Docs

## Overview
The HeroUI MCP server exposes HeroUI v3 documentation to the agent. It supports `@heroui/react` v3 only and runs over stdio. It needs Node.js 22 or higher and is downloaded by `npx` on first use.

## Tools
- `list_components`: list all available HeroUI v3 components.
- `get_component_docs`: anatomy, props, examples, and usage for one or more components.
- `get_component_source_code`: React/TypeScript source (.tsx) of components.
- `get_component_source_styles`: CSS (.css) of components.
- `get_theme_variables`: colors, typography, spacing, with light and dark mode.
- `get_docs`: full documentation by path. Use `/docs/react/getting-started/quick-start` for installation.

## Workflows

### Build with a component
1. Call `list_components` if the component name is unknown.
2. Call `get_component_docs` for the components involved.
3. Use the documented anatomy and props. Do not guess prop names.

### Customize styling
1. Call `get_component_source_styles` for the component.
2. Call `get_theme_variables` for tokens instead of hardcoding values.

### Install or upgrade
1. Call `get_docs` with `/docs/react/getting-started/quick-start`.
2. For upgrades, compare the installed version with the latest release, review the changelog for breaking changes, then apply the code updates.

## Troubleshooting
- Server fails to start: check `node --version` is 22 or higher.
- Component missing: the server only includes components already released in HeroUI v3.
