import {
	acceptsNegative,
	type ColorValue,
	coreUtils,
	createColors,
	defaultMediaQueries,
	isColorPair,
	splitVariants,
	type Utilities,
	type Utility,
	valueRenames,
} from "@stylecent/core";
import { distance as levenshtein } from "fastest-levenshtein";
import type { Config } from "./config/schema";
import { normalizeCSS } from "./normalize";

export function generator(usedClasses: Set<string>, config: Config): string {
	const cssBlocks: string[] = [];

	if (config.safelist) {
		for (const className of config.safelist) usedClasses.add(className);
	}

	if (config.normalize ?? true) {
		cssBlocks.push(normalizeCSS);
	}

	const colorScheme = buildColorScheme(config);
	if (colorScheme) {
		cssBlocks.push(colorScheme);
	}

	const util = generateUtil(usedClasses, config);
	if (util) {
		cssBlocks.push(util);
	}

	return cssBlocks.join("\n\n");
}

function buildColorScheme(config: Config): string | null {
	const colors = config.theme?.colors;
	if (!colors) return null;

	const hasPair = Object.entries(colors).some(
		([key, value]) => key !== "percentage" && isColorPair(value as ColorValue),
	);

	return hasPair ? ":root {\n  color-scheme: light dark;\n}" : null;
}

// the theme merged into core's utilities, once per config object
const built = new WeakMap<Config, Record<string, Utility>>();

function buildUtils(config: Config): Record<string, Utility> {
	const cached = built.get(config);
	if (cached) return cached;

	const baseUtils = coreUtils();
	const utils: Record<string, Utility> = { ...baseUtils };

	let customColors: Record<string, string> | null = null;
	if (config.theme?.colors) {
		const { percentage, ...userColors } = config.theme.colors;
		customColors = createColors(
			userColors,
			percentage?.light,
			percentage?.dark,
		);
	}

	const mergedMediaQueries: { prefix: string; value: string }[] = [
		...defaultMediaQueries,
	];
	if (config.theme?.screens) {
		const userScreens = Object.entries(config.theme.screens).flatMap(
			([prefix, width]) => [
				{ prefix, value: `@media (min-width: ${width})` },
				{ prefix: `c:${prefix}`, value: `@container (min-width: ${width})` },
			],
		);
		for (const qs of userScreens) {
			const idx = mergedMediaQueries.findIndex((q) => q.prefix === qs.prefix);
			if (idx !== -1) mergedMediaQueries[idx] = qs;
			else mergedMediaQueries.push(qs);
		}
	}

	const userStates = Object.entries(config.theme?.states ?? {}).map(
		([prefix, value]) => ({ prefix, value }),
	);

	for (const [key, util] of Object.entries(utils)) {
		let modified = false;
		const newUtil = { ...util };

		if (
			customColors &&
			"black" in newUtil.values &&
			"white" in newUtil.values
		) {
			newUtil.values = { ...newUtil.values, ...customColors };
			modified = true;
		}

		if (config.theme?.fonts && key === "font-family") {
			newUtil.values = { ...newUtil.values, ...config.theme.fonts };
			modified = true;
		}

		if (
			config.theme?.easings &&
			(key === "transition-timing-function" ||
				key === "animation-timing-function")
		) {
			newUtil.values = { ...newUtil.values, ...config.theme.easings };
			modified = true;
		}

		if (config.theme?.boxShadow && key === "box-shadow-outset") {
			newUtil.values = { ...newUtil.values, ...config.theme.boxShadow };
			modified = true;
		}

		if (config.theme?.keyframes && key === "animation-name") {
			const names = Object.fromEntries(
				Object.keys(config.theme.keyframes).map((name) => [name, name]),
			);
			newUtil.values = { ...newUtil.values, ...names };
			modified = true;
		}

		if (config.theme?.screens && newUtil.variants) {
			newUtil.variants = {
				...newUtil.variants,
				mediaQueries: mergedMediaQueries,
			};
			modified = true;
		}

		if (userStates.length > 0 && newUtil.variants) {
			newUtil.variants = {
				...newUtil.variants,
				pseudoClasses: [
					...(newUtil.variants.pseudoClasses ?? []),
					...userStates,
				],
			};
			modified = true;
		}

		if (modified) {
			utils[key] = newUtil;
		}
	}

	built.set(config, utils);
	return utils;
}

export interface ValidationResult {
	valid: string[];
	invalid: string[];
}

export function validateClasses(
	classNames: Iterable<string>,
	config: Config,
): ValidationResult {
	const utils = buildUtils(config);
	const safelist = new Set(config.safelist);

	const valid: string[] = [];
	const invalid: string[] = [];

	for (const originalClassName of classNames) {
		if (safelist.has(originalClassName)) {
			valid.push(originalClassName);
			continue;
		}

		if (generateCSSRule(originalClassName, utils, originalClassName)) {
			valid.push(originalClassName);
		} else {
			invalid.push(originalClassName);
		}
	}

	return { valid, invalid };
}

function isSubsequence(needle: string, haystack: string): boolean {
	let i = 0;
	for (const char of haystack) {
		if (char === needle[i]) i++;
		if (i === needle.length) return true;
	}
	return needle.length === 0;
}

function commonPrefixLength(a: string, b: string): number {
	let n = 0;
	while (n < a.length && n < b.length && a[n] === b[n]) {
		n++;
	}
	return n;
}

function compareScores(a: number[], b: number[]): number {
	for (let i = 0; i < a.length; i++) {
		const diff = (a[i] ?? 0) - (b[i] ?? 0);
		if (diff !== 0) return diff;
	}
	return 0;
}

function renameFor(className: string): string | undefined {
	const match = className.match(/^([a-z]+)[-:](.+)$/);
	const prefix = match?.[1];
	const old = match?.[2];
	if (!prefix || !old) return undefined;
	const value = valueRenames[prefix]?.[old];
	return value ? `${prefix}:${value}` : undefined;
}

export function suggestClasses(
	classNames: Iterable<string>,
	config: Config = {},
): Map<string, string> {
	const utils = buildUtils(config);
	const candidates: string[] = [];
	for (const util of Object.values(utils)) {
		for (const key of Object.keys(util.values)) {
			candidates.push(key === "base" ? util.prefix : `${util.prefix}:${key}`);
		}
	}
	const candidateSet = new Set(candidates);

	const tentative = new Map<string, string[]>();

	for (const originalClassName of classNames) {
		let className = originalClassName;
		let variantPrefix = "";
		let opacitySuffix = "";

		const split = splitVariants(className);
		if (split.variants.length > 0) {
			variantPrefix = split.variants
				.map((v) => (v.endsWith("::") ? v : `${v}:`))
				.join("");
			className = split.base;
		}

		const opacityMatch = className.match(/\/\d+$/);
		if (opacityMatch) {
			opacitySuffix = opacityMatch[0];
			className = className.slice(0, -opacitySuffix.length);
		}

		if (!className) continue;

		// m--4 is a dashed guess at a negative. folding hides the second dash, so
		// the minus has to be carried across by hand or the answer comes back positive
		const negative = className.match(/^([a-z]+)--(.+)$/);
		if (negative?.[1] && negative[2]) {
			const candidate = `${negative[1]}:-${negative[2]}`;
			if (candidateSet.has(`${negative[1]}:${negative[2]}`)) {
				tentative.set(originalClassName, [
					variantPrefix + candidate + opacitySuffix,
					variantPrefix + candidate,
				]);
				continue;
			}
		}

		// tt-n to tt:none is a rename, not a typo, so distance never reaches it
		const renamed = renameFor(className);
		if (renamed) {
			tentative.set(originalClassName, [
				variantPrefix + renamed + opacitySuffix,
				variantPrefix + renamed,
			]);
			continue;
		}

		const maxDistance = className.length <= 4 ? 1 : 2;

		const fold = (s: string) => s.replace(/:/g, "-");
		const folded = fold(className);
		let best: string | undefined;
		let bestScore = [maxDistance + 1, 1, 1, 0];

		for (const candidate of candidates) {
			const foldedCandidate = fold(candidate);
			if (Math.abs(folded.length - foldedCandidate.length) > maxDistance) {
				continue;
			}
			const distance = levenshtein(folded, foldedCandidate);
			if (distance > maxDistance) continue;
			// folding leaves a dashed guess at distance zero from the real class,
			// which is the best suggestion there is, not the absence of one
			if (distance === 0 && candidate === className) continue;

			const score = [
				distance,
				isSubsequence(foldedCandidate, folded) ||
				isSubsequence(folded, foldedCandidate)
					? 0
					: 1,
				foldedCandidate[0] === folded[0] ? 0 : 1,
				-commonPrefixLength(foldedCandidate, folded),
			];

			const comparison = compareScores(score, bestScore);
			if (
				comparison < 0 ||
				(comparison === 0 && best !== undefined && candidate < best)
			) {
				bestScore = score;
				best = candidate;
			}
		}

		if (best !== undefined) {
			tentative.set(originalClassName, [
				variantPrefix + best + opacitySuffix,
				variantPrefix + best,
			]);
		}
	}

	const options = Array.from(tentative.values()).flat();
	const { valid } = validateClasses(options, config);
	const validSet = new Set(valid);

	const suggestions = new Map<string, string>();
	for (const [className, candidatesForClass] of tentative) {
		const match = candidatesForClass.find((option) => validSet.has(option));
		if (match) {
			suggestions.set(className, match);
		}
	}

	return suggestions;
}

function generateUtil(usedClasses: Set<string>, config: Config): string {
	const utils = buildUtils(config);

	const cssRules: string[] = [];
	// keyed by the at-rule chain, joined, outermost first
	const mediaQueryRules: Map<string, string[]> = new Map();
	const processedClasses = new Set<string>();

	const sortedClasses = Array.from(usedClasses).sort();

	for (const originalClassName of sortedClasses) {
		if (processedClasses.has(originalClassName)) continue;

		const res = generateCSSRule(originalClassName, utils, originalClassName);
		if (res) {
			if (res.mediaQueries.length > 0) {
				const key = res.mediaQueries.join("\n");
				const existing = mediaQueryRules.get(key) || [];
				existing.push(res.rule);
				mediaQueryRules.set(key, existing);
			} else {
				cssRules.push(res.rule);
			}
			processedClasses.add(originalClassName);
		}
	}

	const sortedMediaQueries = Array.from(mediaQueryRules.entries()).sort(
		([a], [b]) => a.localeCompare(b),
	);

	const keyframes = config.theme?.keyframes ?? {};
	const usedKeyframes = new Set<string>();
	for (const className of processedClasses) {
		const name = /(?:^|:)an:([a-z][a-z0-9-]*)$/.exec(className)?.[1];
		if (name && name in keyframes) usedKeyframes.add(name);
	}
	for (const name of [...usedKeyframes].sort()) {
		const body = (keyframes[name] ?? "").trim().replace(/^/gm, "  ");
		cssRules.push(`@keyframes ${name} {\n${body}\n}`);
	}

	for (const [key, rules] of sortedMediaQueries) {
		let block = rules.join("\n\n");
		for (const query of key.split("\n").reverse()) {
			block = `${query} {\n${block.replace(/^/gm, "  ")}\n}`;
		}
		cssRules.push(block);
	}

	return cssRules.join("\n\n");
}

interface Peeled {
	mediaQueries: string[];
	pseudoClasses: string;
	pseudoElements: string;
}

function peelVariant(
	className: string,
	variants: Utility["variants"],
	acc: Peeled,
): string | null {
	if (variants?.mediaQueries) {
		for (const mq of variants.mediaQueries) {
			if (className.startsWith(`@${mq.prefix}:`)) {
				if (!acc.mediaQueries.includes(mq.value))
					acc.mediaQueries.push(mq.value);
				return className.slice(mq.prefix.length + 2);
			}
		}
	}

	if (variants?.pseudoElements) {
		for (const pe of variants.pseudoElements) {
			if (className.startsWith(`${pe.prefix}::`)) {
				acc.pseudoElements += pe.value;
				return className.slice(pe.prefix.length + 2);
			}
		}
	}

	if (variants?.pseudoClasses) {
		for (const pc of variants.pseudoClasses) {
			if (
				className.startsWith(`${pc.prefix}:`) &&
				!className.startsWith(`${pc.prefix}::`)
			) {
				acc.pseudoClasses += pc.value;
				if ("media" in pc && pc.media && !acc.mediaQueries.includes(pc.media))
					acc.mediaQueries.push(pc.media);
				return className.slice(pc.prefix.length + 1);
			}
		}
	}

	return null;
}

function matchValue(
	className: string,
	util: Utility,
): { value: string; opacity: string } | null {
	const { prefix, values, variants } = util;

	let body = className;
	let opacity = "";
	if (variants?.opacity) {
		for (const op of variants.opacity) {
			if (body.endsWith(`/${op.prefix}`)) {
				opacity = op.value;
				body = body.slice(0, -(op.prefix.length + 1));
				break;
			}
		}
	}

	if (!body.startsWith(`${prefix}:`) && body !== prefix) return null;

	const valuePart = body === prefix ? "" : body.slice(prefix.length + 1);

	const fn = functionValue(valuePart, util);
	if (fn) return { value: util.wrap ? util.wrap(fn) : fn, opacity };

	const isNegative = valuePart.startsWith("-");
	const lookup = isNegative ? valuePart.slice(1) : valuePart;

	const propertyValue =
		values[lookup === "" ? "base" : lookup] || values[lookup];
	if (!propertyValue) return null;

	if (!isNegative) return { value: propertyValue, opacity };

	// a keyword has no sign to flip, so negateValue returns null and the class
	// is refused rather than silently emitting the positive value

	if (!acceptsNegative(util.properties)) return null;
	const negated = negateValue(propertyValue);
	if (negated === null) return null;

	return { value: negated, opacity };
}

const FUNCTION = /^(calc|clamp|min|max|var)\((.*)\)$/;
// a wrapped value, such as translateY(1rem), ends on its closing paren
const DIMENSION = /\d(?:rem|px|em|%|vw|vh|dvh|svh|lvh|ch|ms|s)\)?$/;
const takesDimension = new WeakMap<Utility, boolean>();

/** A `calc()`, `clamp()`, `min()`, `max()` or `var()` value, as CSS writes it. */
function functionValue(value: string, util: Utility): string | null {
	if (util.functions === false) return null;
	const match = FUNCTION.exec(value);
	if (!match || !balanced(value)) return null;

	// var() is any value; the math functions only make sense where a length or a time does
	if (match[1] !== "var") {
		let dimensions = takesDimension.get(util);
		if (dimensions === undefined) {
			dimensions = Object.values(util.values).some((v) => DIMENSION.test(v));
			takesDimension.set(util, dimensions);
		}
		if (!dimensions) return null;
	}

	return spaceOperators(value);
}

function balanced(value: string): boolean {
	let depth = 0;
	for (const c of value) {
		if (c === "(") depth++;
		else if (c === ")" && --depth < 0) return false;
	}
	return depth === 0;
}

// a class cannot hold spaces, and calc() needs them around + and -
function spaceOperators(value: string): string {
	let out = "";
	let i = 0;
	while (i < value.length) {
		if (value.startsWith("var(", i)) {
			const end = closingParen(value, i + 3);
			out += value.slice(i, end + 1);
			i = end + 1;
			continue;
		}
		const c = value[i] ?? "";
		if ((c === "+" || c === "-") && isBinary(out)) {
			out += ` ${c} `;
		} else {
			out += c;
		}
		i++;
	}
	return out;
}

function closingParen(value: string, open: number): number {
	let depth = 0;
	for (let i = open; i < value.length; i++) {
		if (value[i] === "(") depth++;
		else if (value[i] === ")" && --depth === 0) return i;
	}
	return value.length - 1;
}

// binary after a closing paren or a number, never inside a word like min-content
function isBinary(before: string): boolean {
	if (before.endsWith(")")) return true;
	const word = /[a-z0-9.%]*$/i.exec(before)?.[0] ?? "";
	return /^[\d.]/.test(word);
}

function tryGenerateRule(
	className: string,
	util: Utility,
	originalClassName: string,
): { rule: string; mediaQueries: string[] } | null {
	const { properties, variants } = util;
	const acc: Peeled = {
		mediaQueries: [],
		pseudoClasses: "",
		pseudoElements: "",
	};

	let current = className;
	while (true) {
		const matched = matchValue(current, util);
		if (matched) {
			const finalValue = matched.opacity
				? applyOpacity(matched.value, matched.opacity)
				: matched.value;

			const declarations = properties
				.map((prop) => `${prop}: ${finalValue};`)
				.join("\n  ");

			return {
				rule: `.${escapeCn(originalClassName)}${acc.pseudoClasses}${acc.pseudoElements} {\n  ${declarations}\n}`,
				// sorted, so @sm:@lg: and @lg:@sm: share one block
				mediaQueries: [...acc.mediaQueries].sort((a, b) => a.localeCompare(b)),
			};
		}

		const rest = peelVariant(current, variants, acc);
		if (rest === null) return null;
		current = rest;
	}
}

function isColorValue(value: string): boolean {
	return /^(#[0-9a-f]{6}|oklch\(|light-dark\()/i.test(value);
}

function applyOpacity(value: string, percentage: string): string {
	if (!isColorValue(value)) return value;
	return `color-mix(in oklch, ${value} ${percentage}, transparent)`;
}

const flip = (part: string) =>
	part.startsWith("-") ? part.slice(1) : `-${part}`;

function negateValue(value: string): string | null {
	// a two-value translate, such as 50% 50%, turns on both axes
	const parts = value.split(" ");
	if (parts.every((part) => /^-?[\d.]/.test(part))) {
		return parts.map(flip).join(" ");
	}

	const functionMatch = value.match(/^([a-zA-Z]+\()(-?[\d.]+)(.*)$/);
	if (functionMatch) {
		const [, prefix = "", number = "", suffix = ""] = functionMatch;
		const negatedNumber = number.startsWith("-")
			? number.slice(1)
			: `-${number}`;
		return `${prefix}${negatedNumber}${suffix}`;
	}

	return null;
}

function escapeCn(className: string): string {
	return className.replace(/[:/@%().,+*]/g, "\\$&");
}

// each prefix's utilities, in declaration order, built once per utilities object
const indexes = new WeakMap<Utilities, Map<string, [number, Utility][]>>();

function prefixIndex(utils: Utilities): Map<string, [number, Utility][]> {
	let index = indexes.get(utils);
	if (index) return index;
	index = new Map();
	for (const [i, util] of Object.values(utils).entries()) {
		const entries = index.get(util.prefix) ?? [];
		entries.push([i, util]);
		index.set(util.prefix, entries);
	}
	indexes.set(utils, index);
	return index;
}

// peeling only removes variants from the front, so a class can match only a
// utility whose prefix starts it or follows one of its colons
function candidates(className: string, utils: Utilities): Utility[] {
	const index = prefixIndex(utils);
	const found = new Map<number, Utility>();
	let start = 0;
	while (true) {
		const prefix = /^[^:/]*/.exec(className.slice(start))?.[0] ?? "";
		for (const [i, util] of index.get(prefix) ?? []) found.set(i, util);
		const colon = className.indexOf(":", start);
		if (colon === -1) break;
		start = colon + 1;
	}
	return [...found].sort(([a], [b]) => a - b).map(([, util]) => util);
}

function generateCSSRule(
	className: string,
	utils: Utilities,
	originalClassName: string,
): { rule: string; mediaQueries: string[] } | null {
	for (const util of candidates(className, utils)) {
		const result = tryGenerateRule(className, util, originalClassName);
		if (result) return result;
	}
	return null;
}
