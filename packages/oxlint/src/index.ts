import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { coreUtils } from "@stylecent/core";
import {
	type Config,
	ConfigSchema,
	findConfig,
	suggestClasses,
	validateClasses,
} from "@stylecent/nitro";

// the subset of the ESLint v9 rule API that Oxlint's JS plugins implement
interface Node {
	type: string;
	[key: string]: unknown;
}

interface Context {
	options: unknown[];
	physicalFilename: string;
	report(descriptor: {
		node: Node;
		messageId: string;
		data?: Record<string, string>;
	}): void;
}

interface Rule {
	meta: {
		type: "problem" | "suggestion";
		docs: { description: string };
		messages: Record<string, string>;
		schema: unknown[];
	};
	create(context: Context): Record<string, (node: Node) => void>;
}

/** Options every Stylecent rule accepts. */
export interface RuleOptions {
	/**
	 * Exceptions to the rule. Class names for `no-unknown-classes`, CSS
	 * property names for `no-inline-styles`. A trailing `*` matches a prefix.
	 *
	 * @example ["footer-version", "editor-*"]
	 */
	allow?: string[];

	/**
	 * Replaces the rule's message. `{{className}}`, `{{property}}` and
	 * `{{suggestions}}` are filled in, and left empty where they do not apply.
	 *
	 * @example "Use a class from the scale for {{property}}. See stylecent.config.mjs."
	 */
	message?: string;
}

const optionsSchema = [
	{
		type: "object",
		properties: {
			allow: { type: "array", items: { type: "string" } },
			message: { type: "string" },
		},
		additionalProperties: false,
	},
];

function policy(context: Context) {
	const options = (context.options[0] ?? {}) as RuleOptions;
	const exact = new Set<string>();
	const prefixes: string[] = [];
	for (const entry of options.allow ?? []) {
		if (entry.endsWith("*")) prefixes.push(entry.slice(0, -1));
		else exact.add(entry);
	}

	return {
		allows: (name: string) =>
			exact.has(name) || prefixes.some((prefix) => name.startsWith(prefix)),
		report(node: Node, messageId: string, data: Record<string, string>) {
			if (!options.message) return context.report({ node, messageId, data });
			const filled = { className: "", property: "", suggestions: "", ...data };
			const text = options.message.replace(
				/\{\{(\w+)\}\}/g,
				(_, key: string) => filled[key as keyof typeof filled] ?? "",
			);
			context.report({ node, messageId: "custom", data: { text } });
		},
	};
}

// a config and the verdicts it gave, since a class can pass in one package and fail in another
interface Scope {
	config: Config;
	verdicts: Map<string, { suggestion?: string } | null>;
}

const defaults: Scope = { config: {}, verdicts: new Map() };
const byFolder = new Map<string, Scope>();

// rules run synchronously, so the config is required rather than imported
const requireConfig = createRequire(import.meta.url);

function load(path: string): Scope {
	try {
		const module = requireConfig(path) as { default?: unknown };
		return {
			config: ConfigSchema.parse(module.default ?? module),
			verdicts: new Map(),
		};
	} catch (error) {
		const reason = error instanceof Error ? error.message : String(error);
		throw new Error(`@stylecent/oxlint could not load ${path}: ${reason}`, {
			cause: error,
		});
	}
}

// the nearest stylecent.config.mjs above a file; a file with none gets the defaults
function scopeFor(file: string): Scope {
	const walked: string[] = [];
	let folder = dirname(resolve(file));
	let scope = byFolder.get(folder);
	while (!scope) {
		walked.push(folder);
		const path = findConfig(folder);
		if (path) {
			scope = load(path);
			break;
		}
		const parent = dirname(folder);
		if (parent === folder) {
			scope = defaults;
			break;
		}
		folder = parent;
		scope = byFolder.get(folder);
	}
	for (const seen of walked) byFolder.set(seen, scope);
	return scope;
}

// nitro rebuilds its tables on every call, so each class is checked once per config
function check(classNames: string[], { config, verdicts }: Scope): void {
	const fresh = [...new Set(classNames)].filter((name) => !verdicts.has(name));
	if (fresh.length === 0) return;

	const { invalid } = validateClasses(fresh, config);
	const bad = new Set(invalid);
	const suggestions = invalid.length
		? suggestClasses(invalid, config)
		: new Map<string, string>();

	for (const name of fresh) {
		verdicts.set(
			name,
			bad.has(name) ? { suggestion: suggestions.get(name) } : null,
		);
	}
}

const CLASS_ATTRIBUTES = new Set(["className", "class"]);
const CLASS_FUNCTIONS = new Set(["cn", "cx", "clsx", "classNames"]);

// the string pieces of a class value, through ternaries, `&&`, arrays and object keys
function stringsIn(node: Node | null | undefined): Node[] {
	if (!node) return [];
	switch (node.type) {
		case "Literal":
			return typeof node.value === "string" ? [node] : [];
		case "JSXExpressionContainer":
			return stringsIn(node.expression as Node);
		case "TemplateLiteral":
			return node.quasis as Node[];
		case "ConditionalExpression":
			return [
				...stringsIn(node.consequent as Node),
				...stringsIn(node.alternate as Node),
			];
		case "LogicalExpression":
			return stringsIn(node.right as Node);
		case "ArrayExpression":
			return (node.elements as Node[]).flatMap(stringsIn);
		case "ObjectExpression":
			return (node.properties as Node[]).flatMap((property) =>
				property.type === "Property" && !property.computed
					? stringsIn(property.key as Node)
					: [],
			);
		default:
			return [];
	}
}

const textOf = (node: Node): string =>
	node.type === "TemplateElement"
		? ((node.value as { cooked?: string }).cooked ?? "")
		: (node.value as string);

const calleeName = (node: Node): string | undefined =>
	(node.callee as Node | undefined)?.name as string | undefined;

const noUnknownClasses: Rule = {
	meta: {
		type: "problem",
		docs: { description: "Report class names Stylecent does not generate." },
		messages: {
			unknown:
				"`{{className}}` is not a Stylecent class, so it generates no CSS. Check the prefix and the value against stylecentcss.com/docs, or add it to `allow` if your own stylesheet defines it.",
			didYouMean:
				"`{{className}}` is not a Stylecent class, so it generates no CSS. Did you mean `{{suggestions}}`?",
			custom: "{{text}}",
		},
		schema: optionsSchema,
	},
	create(context) {
		const rule = policy(context);
		const found: { name: string; node: Node }[] = [];
		// `merge` is a common name, so it counts only when imported from stylecent/merge
		const merges = new Set<string>();
		const collect = (value: Node | undefined) => {
			for (const part of stringsIn(value)) {
				for (const name of textOf(part).split(/\s+/)) {
					if (name && !rule.allows(name)) found.push({ name, node: part });
				}
			}
		};

		return {
			JSXAttribute(node) {
				const name = (node.name as Node | undefined)?.name as string;
				if (CLASS_ATTRIBUTES.has(name)) collect(node.value as Node);
			},
			ImportDeclaration(node) {
				if ((node.source as Node).value !== "stylecent/merge") return;
				for (const specifier of node.specifiers as Node[]) {
					merges.add((specifier.local as Node).name as string);
				}
			},
			CallExpression(node) {
				const name = calleeName(node);
				if (!name || !(CLASS_FUNCTIONS.has(name) || merges.has(name))) return;
				for (const argument of node.arguments as Node[]) collect(argument);
			},
			"Program:exit"() {
				const scope = scopeFor(context.physicalFilename);
				check(
					found.map((entry) => entry.name),
					scope,
				);
				for (const { name, node } of found) {
					const verdict = scope.verdicts.get(name);
					if (!verdict) continue;
					const suggestion = verdict.suggestion ?? "";
					rule.report(node, suggestion ? "didYouMean" : "unknown", {
						className: name,
						suggestions: suggestion,
					});
				}
			},
		};
	},
};

// one class per single-property declaration, read from core's own tables
const byDeclaration = new Map<string, string>();
// every property some utility writes; the rest have no class to point to
const writable = new Set<string>();
// the shortest prefix that writes a property on its own, for `var()` values
const byProperty = new Map<string, string>();
for (const utility of Object.values(coreUtils())) {
	for (const property of utility.properties) writable.add(property);
	if (utility.properties.length !== 1) continue;
	const [property] = utility.properties;
	if (!property) continue;
	const prefix = byProperty.get(property);
	if (!prefix || utility.prefix.length < prefix.length) {
		byProperty.set(property, utility.prefix);
	}
	for (const [key, value] of Object.entries(utility.values)) {
		const declaration = `${property}: ${value}`;
		const className = `${utility.prefix}:${key}`;
		const current = byDeclaration.get(declaration);
		if (!current || className.length < current.length) {
			byDeclaration.set(declaration, className);
		}
	}
}

const kebab = (name: string): string =>
	name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);

const noInlineStyles: Rule = {
	meta: {
		type: "suggestion",
		docs: {
			description:
				"Report inline styles Stylecent can write, naming the class that writes the same declaration.",
		},
		messages: {
			useClass: "`{{property}}` is set inline. Use `{{suggestions}}` instead.",
			inline:
				"`{{property}}` is set inline. Use a class from the scale, or pass a value that changes at runtime through a custom property.",
			custom: "{{text}}",
		},
		schema: optionsSchema,
	},
	create(context) {
		const rule = policy(context);
		return {
			JSXAttribute(node) {
				if ((node.name as Node | undefined)?.name !== "style") return;
				const object = (node.value as Node | undefined)?.expression as
					| Node
					| undefined;
				if (object?.type !== "ObjectExpression") return;

				for (const property of object.properties as Node[]) {
					if (property.type !== "Property") continue;
					const key = property.key as Node;
					const raw = (key.name ?? key.value) as string | undefined;
					if (typeof raw !== "string" || raw.startsWith("--")) continue;

					const name = kebab(raw);
					if (!writable.has(name)) continue;
					if (rule.allows(name) || rule.allows(raw)) continue;

					const value = (property.value as Node).value;
					const prefix = byProperty.get(name);
					const className =
						typeof value !== "string"
							? undefined
							: /^var\(--[\w-]+\)$/.test(value) && prefix
								? `${prefix}:${value}`
								: byDeclaration.get(`${name}: ${value}`);
					rule.report(property, className ? "useClass" : "inline", {
						property: typeof value === "string" ? `${name}: ${value}` : name,
						suggestions: className ?? "",
					});
				}
			},
		};
	},
};

/** Every rule, by name. */
export const rules = {
	"no-unknown-classes": noUnknownClasses,
	"no-inline-styles": noInlineStyles,
};

/**
 * Lint rules for Stylecent, loaded by Oxlint as a JS plugin. `meta.name` is
 * the namespace, so a rule reads `stylecent/no-unknown-classes`.
 *
 * @example
 * // .oxlintrc.json
 * { "jsPlugins": ["@stylecent/oxlint"], "rules": { "stylecent/no-unknown-classes": "error" } }
 */
export const plugin = { meta: { name: "stylecent" }, rules };

export default plugin;
