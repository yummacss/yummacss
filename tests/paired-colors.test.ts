import { createColors, generateShades, isColorPair } from "@stylecent/core";
import { generator } from "@stylecent/nitro";
import { describe, expect, it } from "vite-plus/test";

const pair = { light: "#ffffff", dark: "#111214" };

describe("Paired theme colors", () => {
	it("identifies pairs without misreading plain strings", () => {
		expect(isColorPair(pair)).toBe(true);
		expect(isColorPair("#bec6f2")).toBe(false);
		expect(isColorPair({ light: "#fff" } as never)).toBe(false);
	});

	it("emits light-dark() for the base of a paired color", () => {
		const colors = createColors({ surface: pair });
		expect(colors.surface).toBe(
			"light-dark(oklch(1 0 180), oklch(0.182 0.004 264))",
		);
	});

	it("scales both sides independently, pairing shade for shade", () => {
		const colors = createColors({ surface: pair });
		const light = generateShades(pair.light);
		const dark = generateShades(pair.dark);

		expect(colors["surface-1"]).toBe(`light-dark(${light[0]}, ${dark[0]})`);
		expect(colors["surface-12"]).toBe(`light-dark(${light[12]}, ${dark[12]})`);
	});

	it("produces the full 13-step scale for a pair", () => {
		const colors = createColors({ surface: pair });
		const keys = Object.keys(colors).filter((k) => k.startsWith("surface"));
		expect(keys).toHaveLength(13);
		for (const key of keys) {
			expect(colors[key]).toMatch(
				/^light-dark\(oklch\([^)]*\), oklch\([^)]*\)\)$/,
			);
		}
	});

	it("keeps transparent and alpha on either side of a pair", () => {
		const colors = createColors({
			wash: { light: "rgb(255 255 255 / 0.6)", dark: "transparent" },
		});
		expect(colors.wash).toBe(
			"light-dark(oklch(1 0 180 / 0.6), oklch(0 0 none / 0))",
		);
	});

	it("reads an oklch() theme color", () => {
		expect(createColors({ brand: "oklch(.6 .2 264)" }).brand).toBe(
			"oklch(0.6 0.2 264)",
		);
	});

	it("steps each half evenly in lightness", () => {
		const l = generateShades("#2563eb").map((s) =>
			Number(s.match(/^oklch\(([.\d]+)/)?.[1]),
		);
		const light = l
			.slice(0, 7)
			.map((v, i, a) => (i ? (a[i - 1] ?? v) - v : 0))
			.slice(1);
		const dark = l
			.slice(6)
			.map((v, i, a) => (i ? (a[i - 1] ?? v) - v : 0))
			.slice(1);
		for (const steps of [light, dark]) {
			expect(Math.max(...steps) - Math.min(...steps)).toBeLessThan(0.003);
		}
	});

	it("leaves plain string colors exactly as they were", () => {
		const colors = createColors({ brand: "#bec6f2" });
		expect(colors.brand).toBe("oklch(0.835 0.062 277)");
		expect(colors["brand-1"]).toMatch(/^oklch\([.\d]+ [.\d]+ \d+\)$/);
		const withPair = createColors({ brand: "#bec6f2", surface: pair });
		expect(withPair.brand).toBe(colors.brand);
		expect(withPair["blue-4"]).toBe(colors["blue-4"]);
	});

	it("generates usable CSS through the generator", () => {
		const css = generator(new Set(["bg:surface", "c:surface-3"]), {
			buildOptions: { reset: false },
			theme: { colors: { surface: pair } },
		} as never);
		expect(css).toContain(
			"background-color: light-dark(oklch(1 0 180), oklch(0.182 0.004 264));",
		);
		expect(css).toMatch(
			/color:\s*light-dark\(oklch\([^)]*\), oklch\([^)]*\)\);/,
		);
	});
});

describe("color-scheme emission", () => {
	it("declares color-scheme when the theme contains a pair", () => {
		const css = generator(new Set(["bg:surface"]), {
			normalize: false,
			theme: { colors: { surface: pair } },
		} as never);
		expect(css).toContain("color-scheme: light dark;");
	});

	it("stays out of the output when no color is paired", () => {
		const css = generator(new Set(["bg:brand"]), {
			normalize: false,
			theme: { colors: { brand: "#bec6f2" } },
		} as never);
		expect(css).not.toContain("color-scheme");
	});

	it("stays out of the output when there is no theme at all", () => {
		const css = generator(new Set(["bg:blue"]), { normalize: false } as never);
		expect(css).not.toContain("color-scheme");
	});

	it("is not confused by the percentage config key", () => {
		const css = generator(new Set(["bg:brand"]), {
			normalize: false,
			theme: {
				colors: { brand: "#bec6f2", percentage: { light: 10, dark: 10 } },
			},
		} as never);
		expect(css).not.toContain("color-scheme");
	});
});

describe("color-scheme utility", () => {
	const config = { normalize: false } as never;

	it("generates each value", () => {
		const css = generator(new Set(["cs:l", "cs:d", "cs:ld"]), config);
		expect(css).toMatch(/\.cs\\:l\s*\{\s*color-scheme:\s*light;/);
		expect(css).toMatch(/\.cs\\:d\s*\{\s*color-scheme:\s*dark;/);
		expect(css).toMatch(/\.cs\\:ld\s*\{\s*color-scheme:\s*light dark;/);
	});

	it("still resolves corner-shape on the shared cs prefix", () => {
		const css = generator(new Set(["cs:s", "cs:r", "cs:b", "cs:n"]), config);
		expect(css).toMatch(/\.cs\\:s\s*\{\s*corner-shape:\s*squircle;/);
		expect(css).toMatch(/\.cs\\:n\s*\{\s*corner-shape:\s*notch;/);
		expect(css).not.toContain("color-scheme");
	});
});
