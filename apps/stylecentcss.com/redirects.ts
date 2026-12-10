import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { extractProperties } from "./src/utils/doc-properties";

const docsRedirects = [
	{ source: "/docs", destination: "/docs/get-started", permanent: true },
	{ source: "/docs/agents", destination: "/docs/get-started", permanent: true },
	{
		source: "/docs/agents.md",
		destination: "/docs/get-started.md",
		permanent: true,
	},
	{
		source: "/docs/colors",
		destination: "/docs/color-system",
		permanent: true,
	},
	{
		source: "/docs/colours",
		destination: "/docs/color-system",
		permanent: true,
	},
	{
		source: "/docs/colors.md",
		destination: "/docs/color-system.md",
		permanent: true,
	},
	{
		source: "/docs/gtc",
		destination: "/docs/grid-template-columns",
		permanent: true,
	},
	{
		source: "/docs/gtr",
		destination: "/docs/grid-template-rows",
		permanent: true,
	},
];

const DOCS_DIR = join(process.cwd(), "src/content/docs");

function mergedPageRedirects() {
	const files = readdirSync(DOCS_DIR).filter((f) => f.endsWith(".mdx"));
	const pages = new Set(files.map((f) => f.replace(/\.mdx$/, "")));

	return files.flatMap((file) => {
		const root = file.replace(/\.mdx$/, "");
		const content = readFileSync(join(DOCS_DIR, file), "utf8");
		return extractProperties(content)
			.filter(({ name }) => !pages.has(name))
			.map(({ name, anchor }) => ({
				source: `/docs/${name}`,
				destination: `/docs/${root}#${anchor}`,
				permanent: true,
			}));
	});
}

const mergedRedirects = mergedPageRedirects();

export const redirects = [...docsRedirects, ...mergedRedirects];
