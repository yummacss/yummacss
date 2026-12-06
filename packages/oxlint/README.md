# @stylecent/oxlint

Lint rules for [Stylecent](https://stylecentcss.com), for Oxlint.

## Installation

```bash
pnpm add -D oxlint @stylecent/oxlint
```

## Usage

A JS plugin for Oxlint. Each file uses the `stylecent.config.mjs` nearest to it, so your own colors and states pass, in every package of a monorepo too.

```json
// .oxlintrc.json
{
	"jsPlugins": ["@stylecent/oxlint"],
	"rules": {
		"stylecent/no-unknown-classes": "error",
		"stylecent/no-inline-styles": "warn"
	}
}
```

The plugin uses the ESLint plugin format, which is what Oxlint loads, so ESLint can run it too.

| Rule                 | What it reports                                                                                                                                                       |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `no-unknown-classes` | A class Stylecent does not generate, such as `bg:redd-5`, with the closest class that exists.                                                                         |
| `no-inline-styles`   | A property in a `style` object that a Stylecent utility writes, with the class for the same declaration, such as `d:f` for `display: "flex"`. Custom properties pass. |

Both rules read `className` and `class`, and the arguments of `cn`, `cx`, `clsx`, `classNames` and `merge` from `stylecent/merge`.

### Options

Every rule takes `allow` and `message`.

```json
"stylecent/no-unknown-classes": ["error", {
  "allow": ["footer-version", "editor-*"],
  "message": "{{className}} is not on the scale. Did you mean {{suggestions}}?"
}]
```

- `allow` lists class names, or CSS property names for `no-inline-styles`. A trailing `*` matches a prefix.
- `message` replaces the rule's text. `{{className}}`, `{{property}}` and `{{suggestions}}` are filled in.

Skip one line with `// oxlint-disable-next-line stylecent/no-unknown-classes`.

For a one-off check without a linter, run `stylecent lint` from the `stylecent` package.

## Documentation

Learn more at [stylecentcss.com](https://stylecentcss.com)
