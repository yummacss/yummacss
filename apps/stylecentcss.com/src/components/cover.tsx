/** The site's cover, in the reader's colour scheme. */
export default function Cover() {
	return (
		<picture>
			<source media="(prefers-color-scheme: dark)" srcSet="/og-dark.png" />
			<img
				src="/og.png"
				alt="Stylecent"
				width={1200}
				height={630}
				fetchPriority="high"
				className="d:b w:100% h:auto mb:4 br:xl bg:surface os:s ow:1 oo:-1 oc:border"
			/>
		</picture>
	);
}
