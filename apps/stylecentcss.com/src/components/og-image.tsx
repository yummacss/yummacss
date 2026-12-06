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

/** The social image: a light page with the name in its bottom-left corner. */
export default function OgImage() {
	return (
		<div
			style={{
				display: "flex",
				alignItems: "flex-end",
				width: 1200,
				height: 630,
				padding: 72,
				background: "#fafafa",
				color: "#09090b",
				fontFamily: "Inter",
				fontSize: 40,
				fontWeight: 600,
			}}
		>
			stylecentcss
		</div>
	);
}
