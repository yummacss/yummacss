import path from "node:path";
import { defineConfig } from "vite-plus";

// format & lint for every package and the site; each package's own config packs it
export default defineConfig({
	fmt: {
		useTabs: true,
		printWidth: 80,
		// the site's pages hold fences the build fills in
		ignorePatterns: ["**/*.mdx"],
	},
	lint: {
		// sample projects the lint tests run oxlint on
		ignorePatterns: ["tests/fixtures/**"],
		jsPlugins: [
			{ name: "vite-plus", specifier: "vite-plus/oxlint-plugin" },
			{ name: "stylecent", specifier: "@stylecent/oxlint" },
		],
		rules: { "vite-plus/prefer-vite-plus-imports": "error" },
		overrides: [
			{
				files: ["apps/stylecentcss.com/**"],
				rules: {
					// the site's own stylesheet defines it
					"stylecent/no-unknown-classes": [
						"error",
						{ allow: ["footer-version"] },
					],
					"stylecent/no-inline-styles": "error",
				},
			},
			{
				// the preview renderer reads inline styles only
				files: ["apps/stylecentcss.com/src/components/og-image.tsx"],
				rules: { "stylecent/no-inline-styles": "off" },
			},
		],
		options: { typeAware: true, typeCheck: true },
	},
	test: {
		globals: true,
		environment: "node",
		// the site runs its own tests, test:site
		exclude: ["**/node_modules/**", "apps/**"],
	},
	resolve: {
		alias: {
			"@": path.resolve(import.meta.dirname, "./packages/core/src"),
			"@stylecent/core": path.resolve(
				import.meta.dirname,
				"./packages/core/src",
			),
			stylecent: path.resolve(import.meta.dirname, "./packages/cli/src"),
			"@stylecent/nitro": path.resolve(
				import.meta.dirname,
				"./packages/nitro/src",
			),
			"@stylecent/oxlint": path.resolve(
				import.meta.dirname,
				"./packages/oxlint/src",
			),
			"@stylecent/postcss": path.resolve(
				import.meta.dirname,
				"./packages/postcss/src",
			),
			"@stylecent/vite": path.resolve(
				import.meta.dirname,
				"./packages/vite/src",
			),
		},
	},
});
