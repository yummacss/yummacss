import { Check, Copy } from "@/icons";

// both states share one grid cell, so swapping them never moves the button
const CELL = "gcs:1 grs:1 tp:a tdu:200 ttf:out-quart @prm:tp:o";
const ON = "o:100 s:100 fb:0";
const OFF = "o:0 s:25 fb:4";

/** The copy icon, crossing to a check through a blur once something is copied. */
export function CopyGlyph({ copied }: { copied: boolean }) {
	return (
		<span aria-hidden className="d:g pi:c fs:0">
			<Copy className={`w:4 h:4 ${CELL} ${copied ? OFF : ON}`} />
			<Check className={`w:4 h:4 ${CELL} ${copied ? ON : OFF}`} />
		</span>
	);
}

/** Two words in one cell, so the button keeps the width of the longer. */
export function CopyLabel({
	copied,
	idle = "Copy",
	done = "Copied",
}: {
	copied: boolean;
	idle?: string;
	done?: string;
}) {
	const word = "gcs:1 grs:1 tp:o tdu:150 @prm:tp:none";
	return (
		<span aria-hidden className="d:g ws:nw">
			<span className={`${word} ${copied ? "o:0" : "o:100"}`}>{idle}</span>
			<span className={`${word} ${copied ? "o:100" : "o:0"}`}>{done}</span>
		</span>
	);
}
