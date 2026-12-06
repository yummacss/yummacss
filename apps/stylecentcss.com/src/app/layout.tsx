import "@/styles/globals.css";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { GeistSerifSquare } from "geist/font/serif/square";
import type { Metadata } from "next";
import JsonLd from "@/components/json-ld";
import "@/fonts";

const description =
	"Fixed scales for spacing, colors, type and radius without arbitrary utilities.";

export const metadata: Metadata = {
	title: {
		default: "Stylecent - An atomic CSS framework",
		template: "%s · Stylecent",
	},
	description,
	keywords: [
		"utility css",
		"css framework",
		"derived class names",
		"css-native",
		"utility classes",
	],
	metadataBase: new URL("https://stylecentcss.com"),
	openGraph: {
		images: [
			{
				url: "/og.png",
				width: 1200,
				height: 630,
				alt: "Stylecent - An atomic CSS framework",
			},
		],
	},
	twitter: {
		card: "summary_large_image",
		title: "Stylecent - An atomic CSS framework",
		description,
		images: ["/og.png"],
	},
	other: {
		llms: "/llms.txt",
	},
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html
			className={`sb:s spt:20 cs:ld s::bg:accent-dim/10 ${GeistSerifSquare.variable}`}
			lang="en"
			data-scroll-behavior="smooth"
		>
			<body className="bg:page ff:body">
				{children}
				<Analytics />
				<SpeedInsights />
				<JsonLd
					data={{
						"@context": "https://schema.org",
						"@type": "WebSite",
						name: "Stylecent",
						url: "https://stylecentcss.com",
						description,
					}}
				/>
				<JsonLd
					data={{
						"@context": "https://schema.org",
						"@type": "SoftwareApplication",
						name: "Stylecent",
						applicationCategory: "DeveloperApplication",
						operatingSystem: "Any",
						description,
						url: "https://stylecentcss.com",
					}}
				/>
			</body>
		</html>
	);
}
