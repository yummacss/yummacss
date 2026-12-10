import type { CSSProperties } from "react";
import { colorTheme, generateShades } from "@stylecent/core";
import {
	formatHex,
	modeHsl,
	modeHwb,
	modeLab,
	modeLch,
	modeLrgb,
	modeOklab,
	modeOklch,
	modeRgb,
	useMode,
	converter,
	wcagContrast,
	wcagLuminance,
} from "culori/fn";

// the CSS color spaces, plus linear RGB for luminance
for (const mode of [
	modeRgb,
	modeLrgb,
	modeHsl,
	modeHwb,
	modeLab,
	modeLch,
	modeOklab,
	modeOklch,
]) {
	useMode(mode);
}

export { generateShades };

export const SHADE_LABELS = [
	"1",
	"2",
	"3",
	"4",
	"5",
	"6",
	"Base",
	"7",
	"8",
	"9",
	"10",
	"11",
	"12",
];

export const COLOR_FAMILIES: { name: string; color: string }[] = Object.entries(
	colorTheme,
).map(([name, color]) => ({
	name: name.charAt(0).toUpperCase() + name.slice(1),
	color,
}));

/** The palette's families as warm, cool & neutral, in core's order. */
export const COLOR_GROUPS: { name: string; families: string[] }[] = [
	{
		name: "Warm",
		families: ["magenta", "pink", "coral", "red", "orange", "yellow"],
	},
	{
		name: "Cool",
		families: [
			"lime",
			"green",
			"mint",
			"cyan",
			"sky",
			"blue",
			"indigo",
			"violet",
			"lavender",
		],
	},
	{ name: "Neutral", families: ["zinc", "gray", "slate", "silver"] },
];

/** A color as uppercase hex, for copying. */
export const toHex = (color: string): string =>
	(formatHex(color) ?? color).toUpperCase();

const toRgb = converter("rgb");
const toHsl = converter("hsl");
const toOklch = converter("oklch");
const round = (value = 0, digits = 0) => Number(value.toFixed(digits));

/** The color written in each format the drawer offers to copy. */
export function colorFormats(color: string): [string, string][] {
	const rgb = toRgb(color);
	const hsl = toHsl(color);
	const ok = toOklch(color);
	const channel = (v = 0) => Math.round(Math.min(1, Math.max(0, v)) * 255);
	return [
		["Hex", toHex(color)],
		["RGB", `rgb(${channel(rgb?.r)} ${channel(rgb?.g)} ${channel(rgb?.b)})`],
		[
			"HSL",
			`hsl(${round(hsl?.h, 1)} ${round((hsl?.s ?? 0) * 100, 1)}% ${round((hsl?.l ?? 0) * 100, 1)}%)`,
		],
		[
			"OKLCH",
			`oklch(${round(ok?.l, 3)} ${round(ok?.c, 3)} ${round(ok?.h, 1)})`,
		],
	];
}

/** The WCAG contrast ratio between two colors. */
export const contrast = (a: string, b: string): number => wcagContrast(a, b);

/** Whether dark text reads better than white on the color. */
export const isLight = (color: string): boolean => wcagLuminance(color) > 0.179;

/** A swatch's color and edge as custom properties, for `bg:var(--swatch) bc:var(--edge)`. */
export function swatchStyle(color: string): CSSProperties {
	const luminance = wcagLuminance(color);

	// an edge only where the swatch would melt into the page: a pale one on the
	// light theme, a dark one on the dark theme
	const edge =
		luminance > 0.9
			? "light-dark(rgb(0 0 0 / 0.15), transparent)"
			: luminance < 0.1
				? "light-dark(transparent, rgb(255 255 255 / 0.15))"
				: "transparent";

	return { "--swatch": color, "--edge": edge } as CSSProperties;
}

/** The classes that draw a swatch from `swatchStyle`. */
export const SWATCH = "bg:var(--swatch) bw:1 bc:var(--edge) br:md";
