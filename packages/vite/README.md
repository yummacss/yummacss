# @stylecent/vite

Vite plugin for [Stylecent](https://stylecentcss.com).

## Installation

```bash
pnpm add -D @stylecent/vite
```

## Usage

```js
import stylecent from "@stylecent/vite";
import { defineConfig } from "vite";

export default defineConfig({
	plugins: [stylecent()],
});
```

Add `@stylecent;` to your CSS entry file.

## Options

| Option       | Type     | Default                | Description                                  |
| ------------ | -------- | ---------------------- | -------------------------------------------- |
| `config`     | `Config` | -                      | Inline configuration; skips the config file. |
| `configPath` | `string` | `stylecent.config.mjs` | Path to the config file.                     |

## Documentation

Learn more at [stylecentcss.com](https://stylecentcss.com)
