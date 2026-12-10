import type { ReactNode } from "react";
import { FRAME, SHEET } from "@/components/ui/inset";
import Scroller from "@/components/ui/scroller";
import { generateId } from "@/utils/doc-properties";
import {
	type Category,
	getPrefix,
	getReferenceData,
	type ReferenceRow,
	variantGroups,
	variantsLead,
} from "@/utils/stylecent";

interface Props {
	category: Category;
	/** One property, or several that share one scale: the first one's classes show. */
	name?: string;
	names?: string[];
}

// the table draws no outer border: its box does
const TABLE = "w:100% bc:c bc:border ff:m fs:sm";
// the column names show in the frame; the table keeps its own for screen readers
const HEAD = "p:a w:px h:px o:h ws:nw";
// tables with no header row are a sheet on its own, with no frame
const BOX = `ox:auto ${SHEET}`;
const CELL = "px:3 py:3 va:t @md:px:4 @md:py:2";
// rows draw the lines between them, so the last one leaves the edge to the box
const ROW = "bbw:1 bc:border lc:bbw:0";

function Rows({ rows }: { rows: ReferenceRow[] }) {
	return rows.map((row) => (
		<tr key={row.className} className={ROW}>
			<td className={`${CELL} w:30% c:code ws:nw`}>{row.className}</td>
			<td className={`${CELL} c:ink/70`}>{row.details.join(" ")}</td>
		</tr>
	));
}

// a table this long scrolls in its own box, so every class is on the page
const LONG = 12;

/** A table under a sticky header; past LONG rows it scrolls in its own box. */
function Table({
	head,
	rows,
	children,
}: {
	head: [string, string];
	rows: number;
	children: ReactNode;
}) {
	const long = rows > LONG;
	const table = (
		<table className={TABLE}>
			<thead>
				<tr>
					<th className={HEAD}>{head[0]}</th>
					<th className={HEAD}>{head[1]}</th>
				</tr>
			</thead>
			<tbody>{children}</tbody>
		</table>
	);
	return (
		<div className={`my:4 ${FRAME}`}>
			<div aria-hidden className="d:f ai:c min-h:8 px:px fs:xs fw:500 c:ink/60">
				<span className="w:30% px:3 @md:px:4">{head[0]}</span>
				<span className="px:3 @md:px:4">{head[1]}</span>
			</div>
			{long ? (
				<Scroller className={`max-h:96 ${SHEET}`} viewportClassName="ox:auto">
					{table}
				</Scroller>
			) : (
				<div className={`ox:auto ${SHEET}`}>{table}</div>
			)}
		</div>
	);
}

/** A real class from the table, with another prefix in front of its value. */
const example = (rows: ReferenceRow[], from: string, to: string) => {
	const row = rows[Math.min(4, rows.length - 1)];
	return row ? `${to}${row.className.slice(from.length)}` : to;
};

export default function Reference({ category, name, names }: Props) {
	const all = names ?? (name ? [name] : []);
	const first = all[0];
	if (!first) return null;
	const rows = getReferenceData(category, first)?.rows ?? [];
	const others = all.slice(1);

	return (
		<div className="my:6">
			<Table head={["Class", "CSS"]} rows={rows.length}>
				<Rows rows={rows} />
			</Table>
			{others.length > 0 && (
				// each prefix keeps its property's anchor, which search links to
				<p className="my:4 c:ink/80">
					The same values work with{" "}
					{others.map((n, i) => (
						<span key={n}>
							{i > 0 && (i === others.length - 1 ? " & " : ", ")}
							<code id={generateId(n)} className="c:code ff:m fs:md smt:24">
								{getPrefix(category, n)}
							</code>
						</span>
					))}
					, as in{" "}
					<code className="c:code ff:m fs:md">
						{example(
							rows,
							getPrefix(category, first),
							getPrefix(category, others.at(-1) as string),
						)}
					</code>
					.
				</p>
			)}
		</div>
	);
}

/** A sentence with `code` in backticks, set the way the page sets inline code. */
function Prose({ text }: { text: string }) {
	return (
		<p className="my:4 c:ink/80">
			{text.split(/`([^`]+)`/).map((part, i) =>
				i % 2 ? (
					// biome-ignore lint/suspicious/noArrayIndexKey: the split's order is the identity
					<code key={i} className="c:code ff:m fs:md">
						{part}
					</code>
				) : (
					part
				),
			)}
		</p>
	);
}

/** Every kind of variant the utility takes, a table per kind, each row a class to copy. */
export function Variants({
	category,
	name,
	negative = false,
}: {
	category: Category;
	name: string;
	negative?: boolean;
}) {
	const groups = variantGroups(category, name, negative);
	if (groups.length === 0) return null;
	return (
		<>
			<Prose text={variantsLead(category, name)} />
			{groups.map((group) => (
				<section key={group.title}>
					<h3
						id={generateId(group.title)}
						className="mt:8 mb:4 ff:display c:ink fs:xl fw:400 lh:1 smt:24"
					>
						{group.title}
					</h3>
					<Prose text={group.description} />
					<div className={BOX}>
						<table className={TABLE}>
							<tbody>
								{group.lines.map((line) => (
									<tr key={line.className} className={ROW}>
										<td className={`${CELL} w:30% c:code ws:nw`}>
											{line.className}
										</td>
										<td className={`${CELL} c:ink/70 ff:body`}>{line.text}</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				</section>
			))}
		</>
	);
}
