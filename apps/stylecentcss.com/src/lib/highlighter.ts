import {
	createHighlighterCoreSync,
	type HighlighterCore,
	hastToHtml,
	isPlainLang,
	isSpecialLang,
	type ThemeRegistrationAny,
} from "@shikijs/core";
import { createJavaScriptRegexEngine } from "@shikijs/engine-javascript";
import css from "@shikijs/langs/css";
import html from "@shikijs/langs/html";
import javascript from "@shikijs/langs/javascript";
import json from "@shikijs/langs/json";
import jsx from "@shikijs/langs/jsx";
import shellscript from "@shikijs/langs/shellscript";
import tsx from "@shikijs/langs/tsx";
import typescript from "@shikijs/langs/typescript";
import yaml from "@shikijs/langs/yaml";
import {
	transformerNotationDiff,
	transformerNotationHighlight,
	transformerNotationWordHighlight,
} from "@shikijs/transformers";
import type { Element, Root } from "hast";
import { decorateCodeHast } from "@/lib/code-decorate.mjs";
import dark from "@/themes/stylecent-dark.json";
import light from "@/themes/stylecent-light.json";

const THEMES = [light, dark] as unknown as ThemeRegistrationAny[];

let highlighter: HighlighterCore | null = null;

function get(): HighlighterCore {
	if (!highlighter) {
		highlighter = createHighlighterCoreSync({
			themes: THEMES,
			langs: [
				html,
				css,
				tsx,
				typescript,
				javascript,
				jsx,
				shellscript,
				json,
				yaml,
			],
			engine: createJavaScriptRegexEngine(),
		});
	}
	return highlighter;
}

export function highlight(
	code: string,
	lang?: string,
	meta?: string,
	title?: string,
): string {
	const shiki = get();

	let resolved = lang || "text";
	if (!isPlainLang(resolved) && !isSpecialLang(resolved)) {
		if (!shiki.getLoadedLanguages().includes(resolved)) resolved = "text";
	}

	const hast: Root = shiki.codeToHast(code, {
		lang: resolved,
		// light by default; globals.css swaps in --shiki-dark under a dark scheme
		themes: { light: light.name, dark: dark.name },
		meta: { __raw: meta ?? "" },
		transformers: [
			transformerNotationDiff(),
			transformerNotationHighlight(),
			transformerNotationWordHighlight(),
		],
	});

	const pre = hast.children.find(
		(c): c is Element => c.type === "element" && c.tagName === "pre",
	);
	if (pre) decorateCodeHast(pre, meta ?? "", title ?? null);

	return hastToHtml(hast);
}
