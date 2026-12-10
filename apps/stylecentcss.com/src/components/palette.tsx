"use client";

import { Button } from "@base-ui/react";
import { useState } from "react";
import { Check } from "@/icons";
import {
	COLOR_GROUPS,
	generateShades,
	isLight,
	SHADE_LABELS,
	swatchStyle,
	toHex,
} from "@/utils/colors";

interface ColorItem {
	name: string;
	color: string;
}

interface Props {
	data: ColorItem[];
	whitePercentage?: number;
	blackPercentage?: number;
}

export default function Palette({
	data,
	whitePercentage = 14,
	blackPercentage = 14,
}: Props) {
	const byName = new Map(data.map((item) => [item.name.toLowerCase(), item]));
	const ROW = "d:f ai:c g:1 min-w:144";
	const NAME = "w:20 fs:0 ff:m fs:sm c:ink/60";

	return (
		<div className="ox:auto my:6 pb:2">
			<div className={ROW} aria-hidden>
				<span className={NAME} />
				{SHADE_LABELS.map((label) => (
					<span key={label} className="f:1 ta:c fs:xs c:ink/60">
						{label === "Base" ? "base" : label}
					</span>
				))}
			</div>
			{COLOR_GROUPS.map((group) => (
				<section key={group.name} className="d:f fd:c g:1">
					<h3 className="m:0 mt:6 mb:2 fs:sm fw:600 c:ink/60">{group.name}</h3>
					{group.families.map((family) => {
						const item = byName.get(family);
						if (!item) return null;
						const shades = generateShades(
							item.color,
							whitePercentage,
							blackPercentage,
						);
						return (
							<div key={family} className={ROW}>
								<p className={`m:0 ${NAME}`}>{family}</p>
								{shades.map((shade, index) => (
									<ColorSwatch
										key={SHADE_LABELS[index]}
										name={family}
										shade={shade}
										label={SHADE_LABELS[index]}
									/>
								))}
							</div>
						);
					})}
				</section>
			))}
		</div>
	);
}

function ColorSwatch({
	name,
	shade,
	label,
}: {
	name: string;
	shade: string;
	label: string;
}) {
	const [copied, setCopied] = useState(false);
	const ink = isLight(shade) ? "c:black" : "c:white";

	const handleClick = async () => {
		await navigator.clipboard.writeText(toHex(shade));
		setCopied(true);
		setTimeout(() => setCopied(false), 1500);
	};

	return (
		<Button
			onClick={handleClick}
			aria-label={`${name}${label === "Base" ? "" : `-${label}`}: ${toHex(shade)}${copied ? ", copied" : ""}`}
			className={`d:f ai:c jc:c f:1 h:8 p:0 bw:1 bc:var(--edge) br:md c:p fv:oc:ink fv:oo:2 fv:ow:2 ${ink} bg:var(--swatch)`}
			style={swatchStyle(shade)}
		>
			{copied && <Check className="w:3 h:3" />}
		</Button>
	);
}
