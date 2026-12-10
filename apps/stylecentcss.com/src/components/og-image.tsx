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
	light: { page: "#ffffff", ink: "#09090b", mark: "#2563eb" },
	dark: { page: "#15171c", ink: "#fafafa", mark: "#5b8cff" },
};

/** The social image: the headline and the name beside the mark, cut off by the right edge. */
export default function OgImage({
	scheme = "light",
}: {
	scheme?: keyof typeof SCHEMES;
}) {
	const { page, ink, mark } = SCHEMES[scheme];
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
			<svg
				viewBox="0 3 40 40"
				width={760}
				height={760}
				style={{ position: "absolute", right: -230, top: -40 }}
			>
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
			<div
				style={{
					position: "absolute",
					left: 96,
					top: 110,
					display: "flex",
					flexDirection: "column",
					fontSize: 64,
					fontWeight: 400,
					lineHeight: 1.05,
					letterSpacing: "-0.02em",
				}}
			>
				<span>The lightest CSS</span>
				<span>your agent will</span>
				<span>ever write</span>
			</div>
			<div
				style={{
					position: "absolute",
					left: 96,
					bottom: 80,
					fontSize: 40,
					fontWeight: 600,
				}}
			>
				stylecentcss
			</div>
		</div>
	);
}
