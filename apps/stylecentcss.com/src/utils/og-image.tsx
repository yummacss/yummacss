import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import OgImage, { type OgSpec } from "@/components/og-image";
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

export async function ogImage(
	spec: OgSpec | null,
	scheme: "light" | "dark" = "light",
) {
	if (!spec) return new Response("Not found", { status: 404 });

	const font = (file: string) =>
		readFile(join(process.cwd(), "node_modules", file));
	// the image renderer reads woff, not woff2
	const regular = await font(
		"@fontsource/inter/files/inter-latin-400-normal.woff",
	);
	const semibold = await font(
		"@fontsource/inter/files/inter-latin-600-normal.woff",
	);

	const still = await readFile(
		join(process.cwd(), "public", "og", `field-${scheme}.png`),
	);
	const field = `data:image/png;base64,${still.toString("base64")}`;

	return new ImageResponse(<OgImage scheme={scheme} field={field} />, {
		width: 1200,
		height: 630,
		fonts: [
			{ name: "Inter", data: regular, weight: 400, style: "normal" },
			{ name: "Inter", data: semibold, weight: 600, style: "normal" },
		],
	});
}
