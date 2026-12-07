import localFont from "next/font/local";

/** Inter, the site's one face, in the weights the pages use. */
export const inter = localFont({
	src: [
		{
			path: "../node_modules/@fontsource/inter/files/inter-latin-400-normal.woff2",
			weight: "400",
			style: "normal",
		},
		{
			path: "../node_modules/@fontsource/inter/files/inter-latin-500-normal.woff2",
			weight: "500",
			style: "normal",
		},
		{
			path: "../node_modules/@fontsource/inter/files/inter-latin-600-normal.woff2",
			weight: "600",
			style: "normal",
		},
		{
			path: "../node_modules/@fontsource/inter/files/inter-latin-700-normal.woff2",
			weight: "700",
			style: "normal",
		},
	],
	declarations: [{ prop: "font-family", value: "Inter" }],
	display: "swap",
});
