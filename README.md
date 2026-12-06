<a href="https://www.stylecentcss.com">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://www.stylecentcss.com/og-dark.png">
    <img src="https://www.stylecentcss.com/og.png" alt="Stylecent">
  </picture>
</a>

# Stylecent

An atomic CSS framework whose classes are the initials of a property and its value: `d:f` is `display: flex`, `jc:sb` is `justify-content: space-between`, on a fixed scale.

[Documentation](https://www.stylecentcss.com/docs/installation) • [Stylecent UI](https://github.com/stylecent/stylecentui) • [X](https://x.com/stylecent)

## Installation

```bash
pnpm add stylecent -D
pnpm dlx stylecent init
```

## Agent skill

Teach your coding agent Stylecent and Stylecent UI:

```bash
npx skills add stylecent/stylecentcss
```

## Workspace

| Folder                                           | Contents                                   |
| ------------------------------------------------ | ------------------------------------------ |
| [`packages/cli`](packages/cli)                   | `stylecent`, the CLI and `stylecent/merge` |
| [`packages/core`](packages/core)                 | `@stylecent/core`, the utility definitions |
| [`packages/nitro`](packages/nitro)               | `@stylecent/nitro`, the CSS generator      |
| [`packages/vite`](packages/vite)                 | `@stylecent/vite`, the Vite plugin         |
| [`packages/postcss`](packages/postcss)           | `@stylecent/postcss`, the PostCSS plugin   |
| [`packages/oxlint`](packages/oxlint)             | `@stylecent/oxlint`, lint rules for Oxlint |
| [`apps/stylecentcss.com`](apps/stylecentcss.com) | The documentation site                     |
| [`skills/stylecent`](skills/stylecent)           | The agent skill                            |

## Contributing

```bash
pnpm install
pnpm dev:site   # the documentation site
pnpm test       # the packages; pnpm test:site for the site
pnpm check      # format, lint & types
```

## License

This project is licensed under the [MIT License](LICENSE).
