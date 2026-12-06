import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import OgImage, { type OgSpec, type OgTheme } from "@/components/og-image";
import { docs } from "@/utils/docs";
import { type Category, getReferenceData } from "@/utils/stylecent";

export const HOME_OG: OgSpec = {
	kind: "home",
	before: "An atomic",
	word: "CSS",
	second: "framework.",
};

/** The first classes a utility page lists, read from its first Reference. */
function pageClasses(content = ""): string[] {
	const match = content.match(
		/<Reference category="([^"]+)" names?=(?:"|\{\[")([^"]+)"/,
	);
	if (!match) return [];
	const data = getReferenceData(match[1] as Category, match[2]);
	return data?.rows.slice(0, 5).map((row) => row.className) ?? [];
}

export function docsOg(slug: string): OgSpec | null {
	const doc = docs.find((d) => d._meta.path === slug);
	if (!doc) return null;
	return {
		kind: "title",
		title: doc.title,
		description: doc.description,
		classes: pageClasses(doc.content),
	};
}

export async function ogImage(spec: OgSpec | null, theme: OgTheme = "light") {
	if (!spec) return new Response("Not found", { status: 404 });

	const font = (file: string) =>
		readFile(join(process.cwd(), "node_modules", file));
	// the image renderer reads woff, not woff2
	const [regular, semibold] = await Promise.all([
		font("@fontsource/inter/files/inter-latin-400-normal.woff"),
		font("@fontsource/inter/files/inter-latin-600-normal.woff"),
	]);

	return new ImageResponse(<OgImage spec={spec} theme={theme} />, {
		width: 1200,
		height: 630,
		fonts: [
			{ name: "Inter", data: regular, weight: 400, style: "normal" },
			{ name: "Inter", data: semibold, weight: 600, style: "normal" },
		],
	});
}
