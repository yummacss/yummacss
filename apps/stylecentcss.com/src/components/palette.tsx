"use client";

import { Button } from "@base-ui/react";
import { Drawer } from "@base-ui/react/drawer";
import { type CSSProperties, useRef, useState } from "react";
import {
	COLOR_GROUPS,
	generateShades,
	contrast,
	isLight,
	SHADE_LABELS,
	swatchStyle,
	toHex,
} from "@/utils/colors";
import { CopyGlyph } from "./ui/copy-glyph";

interface ColorItem {
	name: string;
	color: string;
}

interface Props {
	data: ColorItem[];
	whitePercentage?: number;
	blackPercentage?: number;
}

// the phone menu's motion, sliding from the right; see mobile-sheet.tsx
const MOTION = {
	"--sheet-ease": "cubic-bezier(0.32, 0.72, 0, 1)",
	"--sheet-close": "calc(var(--drawer-swipe-strength, 1) * 400ms)",
	"--sheet-fade": "calc(1 - var(--drawer-swipe-progress, 0))",
} as CSSProperties;

interface Picked {
	family: string;
	label: string;
	shade: string;
}

const className = ({ family, label }: Picked) =>
	label === "Base" ? family : `${family}-${label}`;

export default function Palette({
	data,
	whitePercentage = 14,
	blackPercentage = 14,
}: Props) {
	const byName = new Map(data.map((item) => [item.name.toLowerCase(), item]));
	const [picked, setPicked] = useState<Picked | null>(null);
	const [open, setOpen] = useState(false);
	const ROW = "d:f ai:c g:1 min-w:144";
	const NAME = "w:20 fs:0 ff:m fs:sm c:ink/60";

	return (
		<>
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
						<h3 className="m:0 mt:6 mb:2 fs:sm fw:600 c:ink/60">
							{group.name}
						</h3>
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
									{shades.map((shade, index) => {
										const label = SHADE_LABELS[index];
										const me = { family, label, shade };
										const on =
											open &&
											picked?.family === family &&
											picked.label === label;
										return (
											<Button
												key={label}
												onClick={() => {
													setPicked(me);
													setOpen(true);
												}}
												aria-label={className(me)}
												aria-haspopup="dialog"
												className={`f:1 h:8 p:0 bw:1 bc:var(--edge) br:md c:p bg:var(--swatch) tp:t tdu:150 ttf:out-quart a:s:95 @prm:tp:none fv:oc:ink fv:oo:2 fv:ow:2 ${on ? "os:s ow:2 oo:2 oc:ink" : ""}`}
												style={swatchStyle(shade)}
											/>
										);
									})}
								</div>
							);
						})}
					</section>
				))}
			</div>
			<Drawer.Root open={open} onOpenChange={setOpen} swipeDirection="right">
				<Drawer.Portal>
					<Drawer.Backdrop
						style={MOTION}
						className="p:f i:0 zi:10 bg:black/40 o:var(--sheet-fade) tp:o tdu:300 ttf:var(--sheet-ease) opening:o:0 closing:o:0 closing:tdu:var(--sheet-close) swiping:tdu:0 @prm:tp:none"
					/>
					<Drawer.Viewport className="d:f p:f i:0 zi:10 jc:fe">
						<Drawer.Popup
							data-chrome
							style={MOTION}
							className="d:f fd:c w:100% max-w:sm h:100% bg:page c:ink blw:1 bc:border os:none tp:t tdu:300 ttf:var(--sheet-ease) opening:ttx:100% closing:ttx:100% closing:tdu:var(--sheet-close) swiping:tdu:0 @prm:tp:none"
						>
							{picked && <Details picked={picked} />}
						</Drawer.Popup>
					</Drawer.Viewport>
				</Drawer.Portal>
			</Drawer.Root>
		</>
	);
}

/** A shade's names and values to copy, and whether text reads on it. */
function Details({ picked }: { picked: Picked }) {
	const name = className(picked);
	const hex = toHex(picked.shade);
	const ink = isLight(picked.shade) ? "c:black" : "c:white";
	const rows = [
		["Background", `bg:${name}`],
		["Text", `c:${name}`],
		["Border", `bc:${name}`],
		["Hex", hex],
		["OKLCH", picked.shade],
	];
	const tones = [
		["White text", "#ffffff", "c:white"],
		["Black text", "#000000", "c:black"],
	];

	return (
		<>
			<div
				className={`d:f ai:fe jc:sb h:48 p:5 ${ink} bg:var(--swatch)`}
				style={swatchStyle(picked.shade)}
			>
				<Drawer.Title className="m:0 fs:xl fw:600">{name}</Drawer.Title>
				<span className="ff:m fs:sm">{hex}</span>
			</div>
			<div className="d:f fd:c p:3">
				{rows.map(([label, value]) => (
					<CopyRow key={label} label={label} value={value} />
				))}
			</div>
			<div className="d:g gtc:2 g:2 px:5">
				{tones.map(([label, against, text]) => {
					const ratio = contrast(picked.shade, against);
					return (
						<div
							key={label}
							className={`d:f fd:c g:1 p:3 br:lg fs:sm fw:600 bg:var(--swatch) ${text}`}
							style={swatchStyle(picked.shade)}
						>
							{label}
							<span
								className={`ff:m fs:xs ${ratio >= 4.5 ? "c:diff-add" : "c:warning"} bg:page px:1 br:sm w:fc`}
							>
								{ratio >= 4.5 ? "Passes" : "Fails"} AA · {ratio.toFixed(1)}
							</span>
						</div>
					);
				})}
			</div>
			<p className="m:0 px:5 py:3 fs:xs c:ink/60">
				Body text needs a contrast of 4.5 to 1 for AA.
			</p>
		</>
	);
}

/** One value, with a button that copies it and says so in place. */
function CopyRow({ label, value }: { label: string; value: string }) {
	const [copied, setCopied] = useState(false);
	const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

	const copy = async () => {
		await navigator.clipboard.writeText(value);
		setCopied(true);
		clearTimeout(timer.current);
		timer.current = setTimeout(() => setCopied(false), 1500);
	};

	return (
		<div className="d:f ai:c jc:sb g:3 px:2 py:2 br:lg h:bg:hover">
			<span className="fs:sm c:ink/60">{label}</span>
			<span className="d:f ai:c g:2 min-w:0">
				<code className="ff:m fs:sm ws:nw o:h to:e">{value}</code>
				<Button
					onClick={copy}
					aria-label={`Copy ${label.toLowerCase()}`}
					className="p:r d:if ai:c jc:c w:8 h:8 fs:0 bc:border bg:surface bw:1 br:md c:ink c:p h:bg:hover a:bg:press fv:oc:ink fv:ow:2"
				>
					<CopyGlyph copied={copied} />
					<span aria-live="polite" className="p:a w:px h:px o:h">
						{copied ? "Copied" : ""}
					</span>
				</Button>
			</span>
		</div>
	);
}
