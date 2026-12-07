import { join } from "node:path";
import { validateClasses } from "@stylecent/nitro";
import { describe, expect, it } from "vite-plus/test";
import { extractClasses, lintProject } from "stylecent/services/lint";

const fixtureDir = join(__dirname, "fixtures", "lint-app");

describe("validateClasses (nitro)", () => {
	it("should accept classes the generator understands", () => {
		const { valid, invalid } = validateClasses(
			["d:f", "@sm:d:b", "h:bg:red-5", "m:-4", "bg:blue-5/50", "c:white"],
			{},
		);

		expect(invalid).toEqual([]);
		expect(valid).toHaveLength(6);
	});

	it("should reject unknown classes", () => {
		const { invalid } = validateClasses(
			["gap-4", "items-center", "flex-col", "docs-card"],
			{},
		);

		expect(invalid).toEqual(["gap-4", "items-center", "flex-col", "docs-card"]);
	});

	it("should treat safelist entries as valid", () => {
		const { valid, invalid } = validateClasses(["bg:page/90"], {
			safelist: ["bg:page/90"],
		});

		expect(valid).toEqual(["bg:page/90"]);
		expect(invalid).toEqual([]);
	});

	it("should accept custom theme colors", () => {
		const { invalid } = validateClasses(["bg:brand-5", "c:brand"], {
			theme: { colors: { brand: "#9333ea" } },
		});

		expect(invalid).toEqual([]);
	});
});

describe("extractClasses (stylecent lint)", () => {
	it("should only extract from class attribute contexts", () => {
		const classes = extractClasses(
			'const s = "not-a-class"; <div className="d:f p:4">, cn("m:2 c:white")',
		);

		expect(classes.has("d:f")).toBe(true);
		expect(classes.has("p:4")).toBe(true);
		expect(classes.has("m:2")).toBe(true);
		expect(classes.has("c:white")).toBe(true);
		expect(classes.has("not-a-class")).toBe(false);
	});

	it("should skip template literal expressions", () => {
		const classes = extractClasses(
			`<div className={\`d:f \${isActive ? 'bg:red-5' : ''} p:4\`}>`,
		);

		expect(classes.has("d:f")).toBe(true);
		expect(classes.has("p:4")).toBe(true);
	});

	it("should extract classes with a function value", () => {
		const classes = extractClasses(
			'<i class="d:f zz:calc(1px) td:calc(40ms) w:min(100%,calc(100vw-2rem))"></i>',
		);

		expect(classes.has("zz:calc(1px)")).toBe(true);
		expect(classes.has("td:calc(40ms)")).toBe(true);
		expect(classes.has("w:min(100%,calc(100vw-2rem))")).toBe(true);
	});

	it("should report a function value that builds nothing", () => {
		const { invalid } = validateClasses(
			["zz:calc(1px)", "d:calc(1+1)", "w:calc(100%-2rem)"],
			{},
		);

		expect(invalid).toEqual(["zz:calc(1px)", "d:calc(1+1)"]);
	});
});

describe("lintProject (stylecent lint)", () => {
	it("should report unknown classes with their files", async () => {
		const result = await lintProject({ cwd: fixtureDir });

		expect(result.files).toBe(2);
		const invalidNames = result.invalid.map((entry) => entry.className);
		expect(invalidNames).toEqual(["docs-card", "gap-4", "items-center"]);

		const gap = result.invalid.find((entry) => entry.className === "gap-4");
		expect(gap?.files).toHaveLength(1);
		expect(gap?.files[0]?.endsWith("Bad.tsx")).toBe(true);
		expect(gap?.suggestion).toBe("g:4");
	});

	it("should not report valid classes, variants, or safelist entries", async () => {
		const result = await lintProject({ cwd: fixtureDir });
		const invalidNames = result.invalid.map((entry) => entry.className);

		for (const cls of ["d:f", "@sm:d:b", "h:bg:red-5", "m:-4", "c:white"]) {
			expect(invalidNames).not.toContain(cls);
		}
	});

	it("should skip allowlisted classes", async () => {
		const result = await lintProject({
			cwd: fixtureDir,
			allowlist: ["docs-card"],
		});

		const invalidNames = result.invalid.map((entry) => entry.className);
		expect(invalidNames).toEqual(["gap-4", "items-center"]);
	});
});
