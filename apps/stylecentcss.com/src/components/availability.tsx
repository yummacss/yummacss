import { Chrome, Edge, Firefox, Safari } from "@ridemountainpig/svgl-react";
import { baselineFor } from "../utils/baseline";

const ICONS = {
	chrome: Chrome,
	edge: Edge,
	firefox: Firefox,
	safari: Safari,
} as const;

const DOT = {
	high: "bg:diff-add",
	low: "bg:accent",
	none: "bg:warning",
} as const;

interface Props {
	path: string;
}

export default function Availability({ path }: Props) {
	const baseline = baselineFor(path);
	if (!baseline) return null;

	const { level, label, browsers } = baseline;

	return (
		<span className="d:if ai:c g:2 h:7 pl:2 pr:3 bc:border bg:surface bw:1 br:9999 bs-o:raised fs:sm c:ink">
			<span
				aria-hidden="true"
				className={`w:2 h:2 br:9999 ${DOT[level || "none"]}`}
			/>
			{label}
			<span aria-hidden="true" className="w:px h:3 bg:border" />
			<span className="d:if ai:c g:1">
				{browsers.map((browser) => {
					const Icon = ICONS[browser.key as keyof typeof ICONS];
					return (
						<Icon
							key={browser.key}
							aria-label={`${browser.name} ${browser.version ?? "unsupported"}`}
							role="img"
							className={`w:4 h:4 ${browser.supported ? "" : "fgr:100 o:40"}`}
						/>
					);
				})}
			</span>
		</span>
	);
}
