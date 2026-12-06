import { defineConfig } from "stylecent";

export default defineConfig({
	source: ["./src/**/*.{ts,tsx,mdx,mjs}"],
	theme: {
		colors: {
			"accent-dim": { light: "#93b4f5", dark: "#7aa2f7" },
			"diff-add": { light: "#2e7d5b", dark: "#a8e1ad" },
			"diff-remove": { light: "#a8372b", dark: "#e1a8a8" },
			accent: { light: "#2563eb", dark: "#7aa7ff" },
			// blue in both schemes, where accent turns pale in the dark
			brand: "#296ff0",
			border: { light: "#e2e8f0", dark: "#1f2937" },
			code: { light: "#1d4ed8", dark: "#93c5fd" },
			ink: { light: "#0f172a", dark: "#ffffff" },
			hover: { light: "#f1f5f9", dark: "#111827" },
			page: { light: "#f8fafc", dark: "#0b1120" },
			press: { light: "#e2e8f0", dark: "#0a0f1c" },
			surface: { light: "#ffffff", dark: "#111827" },
			warning: { light: "#b4581a", dark: "#f0b27a" },
		},
		fonts: {
			body: "Inter, sans-serif",
			display: "Inter, sans-serif",
			system: "system-ui, sans-serif",
		},
		// the primary button: a drop shadow, a soft inner glow, a lit top edge and a ring in the fill
		boxShadow: {
			tactile:
				"0 3px 6px #00000033, inset 0 0 6px 2px #ffffff3d, inset 0 1px 0 #ffffff66, 0 0 0 1px #296ff0",
			"tactile-press":
				"0 1px 2px #00000033, inset 0 0 6px 2px #ffffff3d, inset 0 1px 0 #ffffff40, 0 0 0 1px #296ff0",
			raised:
				"0 1px 2px light-dark(#0f172a14, #00000066), inset 0 1px 0 light-dark(#ffffff, #ffffff0f)",
		},
		// base ui related
		states: {
			closing: "[data-ending-style]",
			hovering: "[data-hovering]",
			opening: "[data-starting-style]",
			scrolling: "[data-scrolling]",
			swiping: "[data-swiping]",
		},
		easings: {
			"out-quart": "cubic-bezier(0.25, 1, 0.5, 1)",
		},
		keyframes: {
			spin: "to { rotate: 360deg; }",
		},
	},
});
