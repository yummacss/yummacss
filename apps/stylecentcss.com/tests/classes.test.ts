import { readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { type Config, validateClasses } from "@stylecent/nitro";
import { describe, expect, it } from "vite-plus/test";
import { extractClasses } from "../scripts/extract-classes.mjs";
import { rootDir, tsxFilesIn } from "./helpers";

const config = (await import("../stylecent.config.mjs")).default as Config;

const siteFiles = [
	...tsxFilesIn(join(rootDir, "src/app")),
	...tsxFilesIn(join(rootDir, "src/components")),
	join(rootDir, "src/mdx-components.tsx"),
];

// a class the site's own stylesheet defines
const ALLOWED = new Set(["footer-version"]);

function invalidIn(
	files: string[],
	read: (source: string) => Set<string>,
): string[] {
	const owners = new Map<string, string>();
	for (const file of files) {
		for (const className of read(readFileSync(file, "utf-8"))) {
			if (!ALLOWED.has(className)) {
				owners.set(className, relative(rootDir, file));
			}
		}
	}

	return validateClasses(owners.keys(), config).invalid.map(
		(c) => `${c} (${owners.get(c)})`,
	);
}

describe("Stylecent classes", () => {
	it("are all classes Stylecent generates", () => {
		expect(invalidIn(siteFiles, extractClasses)).toEqual([]);
	});
});
