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
			// the mark's three strokes, top to bottom
			"mark-1": { light: "#1e40af", dark: "#2563eb" },
			"mark-2": { light: "#1d4ed8", dark: "#3b82f6" },
			"mark-3": { light: "#2563eb", dark: "#60a5fa" },
			border: { light: "#e4e4e7", dark: "#2b2f38" },
			code: { light: "#27272a", dark: "#e4e4e7" },
			ink: { light: "#09090b", dark: "#fafafa" },
			hover: { light: "#f4f4f5", dark: "#23272e" },
			page: { light: "#ffffff", dark: "#15171c" },
			press: { light: "#e4e4e7", dark: "#2b3038" },
			surface: { light: "#fafafa", dark: "#1c1f25" },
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
				"0 1px 2px light-dark(#09090b14, #00000066), inset 0 1px 0 light-dark(#ffffff, #ffffff0f)",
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
