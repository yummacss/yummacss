import { mkdtempSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { isAbsolute, join } from "node:path";
import { loadConfig, scan } from "@stylecent/nitro";
import { afterAll, describe, expect, it } from "vite-plus/test";

const fixtureDir = join(__dirname, "fixtures", "plugin-app");
const tempDirs: string[] = [];

function makeTempDir(): string {
	const dir = mkdtempSync(join(tmpdir(), "stylecent-loader-"));
	tempDirs.push(dir);
	return dir;
}

afterAll(() => {
	for (const dir of tempDirs) {
		rmSync(dir, { recursive: true, force: true });
	}
});

describe("loadConfig", () => {
	it("should parse an inline config without touching the filesystem", async () => {
		const { config, path } = await loadConfig({
			config: { source: ["src/**/*.tsx"], output: "out.css" },
		});

		expect(path).toBeNull();
		expect(config.source).toEqual(["src/**/*.tsx"]);
		expect(config.output).toBe("out.css");
		expect(config.normalize).toBe(true);
	});

	it("should load stylecent.config.mjs from cwd", async () => {
		const { config, path } = await loadConfig({ cwd: fixtureDir });

		expect(path).toBe(join(fixtureDir, "stylecent.config.mjs"));
		expect(config.source).toEqual(["src/**/*.tsx"]);
		expect(config.safelist).toEqual(["c:white"]);
	});

	it("should load a config from an explicit relative path", async () => {
		const { config } = await loadConfig({
			cwd: join(fixtureDir, "src"),
			path: "../stylecent.config.mjs",
		});

		expect(config.source).toEqual(["src/**/*.tsx"]);
	});

	it("should throw when the config file is missing", async () => {
		await expect(loadConfig({ cwd: makeTempDir() })).rejects.toThrow();
	});

	it("should throw when the config file is invalid", async () => {
		const dir = makeTempDir();
		writeFileSync(
			join(dir, "stylecent.config.mjs"),
			"export default { source: 'not-an-array' };",
		);

		await expect(loadConfig({ cwd: dir })).rejects.toThrow();
	});

	it("should pick up config edits in long-running processes", async () => {
		const dir = makeTempDir();
		const configPath = join(dir, "stylecent.config.mjs");

		writeFileSync(configPath, "export default { output: 'a.css' };");
		const first = await loadConfig({ cwd: dir });
		expect(first.config.output).toBe("a.css");

		writeFileSync(configPath, "export default { output: 'b.css' };");
		const later = new Date(Date.now() + 1000);
		utimesSync(configPath, later, later);

		const second = await loadConfig({ cwd: dir });
		expect(second.config.output).toBe("b.css");
	});
});

describe("scan", () => {
	it("should return used classes and absolute file paths", async () => {
		const { classes, files } = await scan(["src/**/*.tsx"], {
			cwd: fixtureDir,
		});

		expect(classes.has("d:f")).toBe(true);
		expect(classes.has("ai:c")).toBe(true);
		expect(classes.has("bg:red-5")).toBe(true);
		expect(classes.has("p:4")).toBe(true);
		expect(classes.has("m:2")).toBe(true);

		expect(files).toHaveLength(2);
		for (const file of files) {
			expect(isAbsolute(file)).toBe(true);
		}
		expect(files.some((file) => file.endsWith("App.tsx"))).toBe(true);
		expect(files.some((file) => file.endsWith("Button.tsx"))).toBe(true);
	});
});
