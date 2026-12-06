import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { describe, expect, it } from "vite-plus/test";

const oxlint = resolve(__dirname, "../node_modules/.bin/oxlint");
const plugin = resolve(__dirname, "../packages/oxlint/src/index.ts");

interface Message {
	message: string;
	line: number;
	column: number;
}

// runs the plugin the way a project does: Oxlint loading it as a JS plugin
function lint(code: string, rules: Record<string, unknown>): Message[] {
	const dir = mkdtempSync(join(tmpdir(), "stylecent-oxlint-"));
	try {
		writeFileSync(join(dir, "row.jsx"), code);
		writeFileSync(
			join(dir, ".oxlintrc.json"),
			JSON.stringify({ plugins: [], jsPlugins: [plugin], rules }),
		);
		let output: string;
		try {
			output = execFileSync(
				oxlint,
				["-c", ".oxlintrc.json", "--format", "json", "row.jsx"],
				{
					cwd: dir,
					encoding: "utf8",
				},
			);
		} catch (error) {
			output = (error as { stdout: string }).stdout;
		}
		const { diagnostics } = JSON.parse(output) as {
			diagnostics: {
				message: string;
				code: string;
				labels: { span: { line: number; column: number } }[];
			}[];
		};
		return diagnostics
			.filter((d) => d.code.startsWith("stylecent("))
			.map((d) => ({ message: d.message, ...d.labels[0]!.span }))
			.sort((a, b) => a.line - b.line || a.column - b.column)
			.map(({ message, line, column }) => ({ message, line, column }));
	} finally {
		rmSync(dir, { recursive: true, force: true });
	}
}

const named = (messages: Message[]) =>
	messages.map((m) => m.message.split("`")[1]);

describe("stylecent/no-unknown-classes", () => {
	it("should report a class Stylecent does not generate, with the closest one", () => {
		const messages = lint('const a = <div className="d:f ai:c bg:redd-5" />;', {
			"stylecent/no-unknown-classes": "error",
		});

		expect(messages.map((m) => m.message)).toEqual([
			"`bg:redd-5` is not a Stylecent class, so it generates no CSS. Did you mean `bg:red-5`?",
		]);
	});

	it("should read ternaries, template chunks and class functions", () => {
		const messages = lint(
			"const a = <span className={on ? 'c:indigo fw:600' : 'fw:66'} />;\n" +
				"const b = <kbd className={`px:2 ${x} zz:9`} />;\n" +
				"const c = cn('d:f', on && 'qq:1', ['p:4', 'xx:2'], { 'yy:3': on });",
			{ "stylecent/no-unknown-classes": "error" },
		);

		expect(named(messages)).toEqual(["fw:66", "zz:9", "qq:1", "xx:2", "yy:3"]);
	});

	it("should read merge only when it comes from stylecent/merge", () => {
		const messages = lint(
			"import { merge as m } from 'stylecent/merge';\n" +
				"import merge from 'lodash.merge';\n" +
				"m('p:4 qq:1');\n" +
				"merge({}, { notAClass: 1 });",
			{ "stylecent/no-unknown-classes": "error" },
		);

		expect(named(messages)).toEqual(["qq:1"]);
	});

	it("should accept variants, opacity, negatives and allowed names", () => {
		const messages = lint(
			'const a = <div className="@sm:d:b h:bg:red-5 bg:blue-5/50 m:-4 site-logo editor-root" />;',
			{
				"stylecent/no-unknown-classes": [
					"error",
					{ allow: ["site-logo", "editor-*"] },
				],
			},
		);

		expect(messages).toEqual([]);
	});

	it("should fill a custom message", () => {
		const messages = lint('const a = <i className="bg:redd-5" />;', {
			"stylecent/no-unknown-classes": [
				"error",
				{ message: "{{className}} is wrong, try {{suggestions}}." },
			],
		});

		expect(messages.map((m) => m.message)).toEqual([
			"bg:redd-5 is wrong, try bg:red-5.",
		]);
	});

	it("should leave other attributes alone", () => {
		const messages = lint('const a = <a href="not-a-class" />;', {
			"stylecent/no-unknown-classes": "error",
		});

		expect(messages).toEqual([]);
	});
});

describe("stylecent/no-inline-styles", () => {
	it("should report each inline property, naming the class that writes it", () => {
		const messages = lint(
			'const a = <div style={{ display: "flex", justifyContent: "space-between", width: "37px", "--gap": "4px" }} />;',
			{ "stylecent/no-inline-styles": "error" },
		);

		expect(messages.map((m) => m.message)).toEqual([
			"`display: flex` is set inline. Use `d:f` instead.",
			"`justify-content: space-between` is set inline. Use `jc:sb` instead.",
			"`width: 37px` is set inline. Use a class from the scale, or pass a value that changes at runtime through a custom property.",
		]);
	});

	it("should name the class that takes a custom property", () => {
		const messages = lint(
			'const a = <div style={{ width: "var(--panel)", marginTop: "var(--gap)" }} />;',
			{ "stylecent/no-inline-styles": "error" },
		);

		expect(messages.map((m) => m.message)).toEqual([
			"`width: var(--panel)` is set inline. Use `w:var(--panel)` instead.",
			"`margin-top: var(--gap)` is set inline. Use `mt:var(--gap)` instead.",
		]);
	});

	it("should leave properties no utility writes alone", () => {
		const messages = lint(
			'const a = <stop style={{ stopColor: "light-dark(#fff, #000)", fontSize: "9rem" }} />;',
			{ "stylecent/no-inline-styles": "error" },
		);

		expect(messages.map((m) => m.message)).toEqual([
			"`font-size: 9rem` is set inline. Use a class from the scale, or pass a value that changes at runtime through a custom property.",
		]);
	});

	it("should skip allowed properties", () => {
		const messages = lint(
			'const a = <div style={{ width: "37px", gridTemplateAreas: "a b" }} />;',
			{
				"stylecent/no-inline-styles": ["error", { allow: ["width", "grid-*"] }],
			},
		);

		expect(messages).toEqual([]);
	});
});

// lints a project of several files from its root, as a monorepo's lint does
function lintTree(
	files: Record<string, string>,
	rules: Record<string, unknown>,
): { output: string; reported: string[] } {
	const dir = mkdtempSync(join(tmpdir(), "stylecent-oxlint-"));
	try {
		for (const [path, source] of Object.entries(files)) {
			mkdirSync(dirname(join(dir, path)), { recursive: true });
			writeFileSync(join(dir, path), source);
		}
		writeFileSync(
			join(dir, ".oxlintrc.json"),
			JSON.stringify({ plugins: [], jsPlugins: [plugin], rules }),
		);
		let output: string;
		try {
			output = execFileSync(
				oxlint,
				["-c", ".oxlintrc.json", "--format", "json"],
				{
					cwd: dir,
					encoding: "utf8",
					stdio: ["ignore", "pipe", "pipe"],
				},
			);
		} catch (error) {
			const failed = error as { stdout: string; stderr: string };
			output = `${failed.stdout}${failed.stderr}`;
		}
		const json = output.slice(output.indexOf("{"));
		const reported = json.startsWith("{")
			? (
					JSON.parse(json) as {
						diagnostics: { code?: string; filename: string; message: string }[];
					}
				).diagnostics
					.filter((d) => d.code?.startsWith("stylecent("))
					.map((d) => `${d.filename}: ${d.message.split("`")[1]}`)
					.sort()
			: [];
		return { output, reported };
	} finally {
		rmSync(dir, { recursive: true, force: true });
	}
}

describe("config lookup", () => {
	const brand = 'export default { theme: { colors: { brand: "#4c5fc7" } } };';
	const row = 'const a = <div className="c:brand d:f" />;';

	it("should give each file the nearest stylecent.config.mjs above it", () => {
		const { reported } = lintTree(
			{
				"apps/site/stylecent.config.mjs": brand,
				"apps/site/src/ui/row.jsx": row,
				"apps/other/row.jsx": row,
			},
			{ "stylecent/no-unknown-classes": "error" },
		);

		expect(reported).toEqual(["apps/other/row.jsx: c:brand"]);
	});

	it("should find a shared config at the root from any folder", () => {
		const { reported } = lintTree(
			{ "stylecent.config.mjs": brand, "packages/a/src/row.jsx": row },
			{ "stylecent/no-unknown-classes": "error" },
		);

		expect(reported).toEqual([]);
	});

	it("should name a config that does not load", () => {
		const { output } = lintTree(
			{
				"apps/site/stylecent.config.mjs": "export default {",
				"apps/site/row.jsx": row,
			},
			{ "stylecent/no-unknown-classes": "error" },
		);

		expect(output).toMatch(
			/could not load .*apps\/site\/stylecent\.config\.mjs/,
		);
	});
});
