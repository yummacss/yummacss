export type OgSpec =
	| {
			// two lines with one word selected, for a product's home
			kind: "home";
			before: string;
			word: string;
			second: string;
	  }
	| {
			// the page title selected, for docs pages
			kind: "title";
			title: string;
			description?: string;
			classes?: string[];
	  };

const SCHEMES = {
	light: {
		page: "#ffffff",
		ink: "#09090b",
		mark: "#2563eb",
		border: "#e4e4e7",
	},
	dark: { page: "#15171c", ink: "#fafafa", mark: "#5b8cff", border: "#2b2f38" },
};

// the frame's lines, as in the sketch: a gutter, the field's edge, the rule over the headline
const GUTTER = 128;
const SPLIT = 666;
const RULE = 455;

/** The social image: the name and headline framed by lines beside a still of the landing page's field. */
export default function OgImage({
	scheme = "light",
	field,
}: {
	scheme?: keyof typeof SCHEMES;
	/** The field still, as a data URL. */
	field: string;
}) {
	const { page, ink, mark, border } = SCHEMES[scheme];
	const line = (style: Record<string, number | string>) => (
		<div style={{ position: "absolute", background: border, ...style }} />
	);
	return (
		<div
			style={{
				display: "flex",
				position: "relative",
				width: 1200,
				height: 630,
				background: page,
				color: ink,
				fontFamily: "Inter",
			}}
		>
			<img
				src={field}
				alt=""
				width={1200 - SPLIT}
				height={630}
				style={{
					position: "absolute",
					left: SPLIT,
					top: 0,
					objectFit: "cover",
					objectPosition: "top",
				}}
			/>
			{line({ left: GUTTER, top: 0, width: 1, height: 630 })}
			{line({ left: SPLIT, top: 0, width: 1, height: 630 })}
			{line({ left: 0, top: RULE, width: SPLIT, height: 1 })}
			<div
				style={{
					position: "absolute",
					left: GUTTER + 40,
					top: 44,
					display: "flex",
					alignItems: "center",
					gap: 14,
					fontSize: 32,
					fontWeight: 600,
				}}
			>
				<svg viewBox="0 3 40 40" width={38} height={38}>
					<g fill={mark}>
						<path
							opacity={0.7}
							d="m5.03741 15.4637c.7506-2.8008 3.62961-5.67985 6.43049-6.43044l17.4617-4.67957c2.8009-.7506 4.4629.91146 3.7123 3.71231l-4.6795 17.4617c-.7506 2.8009-3.6297 5.6799-6.4305 6.4305l-17.46175 4.6796c-2.80085.7505-4.462904-.9115-3.712306-3.7124z"
						/>
						<path
							opacity={0.7}
							d="m12.0355 22.4642c.7506-2.8008 3.6296-5.6799 6.4304-6.4305l17.4617-4.6795c2.8009-.7506 4.4629.9114 3.7123 3.7123l-4.6795 17.4617c-.7506 2.8009-3.6296 5.6799-6.4305 6.4305l-17.4617 4.6795c-2.80085.7506-4.46291-.9114-3.71231-3.7123z"
						/>
					</g>
				</svg>
				stylecentcss
			</div>
			<div
				style={{
					position: "absolute",
					left: GUTTER + 40,
					top: RULE,
					height: 630 - RULE,
					width: SPLIT - GUTTER - 64,
					display: "flex",
					flexDirection: "column",
					justifyContent: "center",
					fontSize: 44,
					fontWeight: 400,
					lineHeight: 1.1,
					letterSpacing: "-0.02em",
				}}
			>
				<span>The lightest CSS your</span>
				<span>agent will ever write</span>
			</div>
		</div>
	);
}
