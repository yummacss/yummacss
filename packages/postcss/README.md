# @stylecent/postcss

PostCSS plugin for [Stylecent](https://stylecentcss.com).

## Installation

```bash
pnpm add -D @stylecent/postcss
```

## Usage

```js
export default {
	plugins: {
		"@stylecent/postcss": {},
	},
};
```

Add `@stylecent;` to your CSS entry file.

## Options

| Option       | Type     | Default                | Description                                  |
| ------------ | -------- | ---------------------- | -------------------------------------------- |
| `config`     | `Config` | -                      | Inline configuration; skips the config file. |
| `configPath` | `string` | `stylecent.config.mjs` | Path to the config file.                     |
| `cwd`        | `string` | `process.cwd()`        | Directory to resolve config and globs from.  |

## Documentation

Learn more at [stylecentcss.com](https://stylecentcss.com)
