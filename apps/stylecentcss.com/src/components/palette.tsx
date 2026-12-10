"use client";

import { Button } from "@base-ui/react";
import { Drawer } from "@base-ui/react/drawer";
import { useRef, useState } from "react";
import {
	COLOR_GROUPS,
	generateShades,
	colorFormats,
	contrast,
	SHADE_LABELS,
	swatchStyle,
} from "@/utils/colors";
import { Close } from "@/icons";
import { CopyGlyph } from "./ui/copy-glyph";
import { FRAME, FRAME_HEAD, SHEET } from "./ui/inset";

interface ColorItem {
	name: string;
	color: string;
}

interface Props {
	data: ColorItem[];
	whitePercentage?: number;
	blackPercentage?: number;
}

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
						data-chrome
						className="p:f i:0 zi:10 bg:black/40 bf-b:sm tp:o tdu:300 ttf:out-quart opening:o:0 closing:o:0 closing:tdu:200 closing:ttf:eo swiping:tp:none @prm:tp:none"
					/>
					<Drawer.Viewport className="d:f p:f i:0 zi:20 jc:fe">
						<Drawer.Popup
							data-chrome
							className="d:f h:100% w:104 max-w:100% p:3 os:none ttx:var(--drawer-swipe-movement-x) opening:ttx:100% closing:ttx:100% tp:t tdu:300 ttf:out-quart closing:tdu:200 closing:ttf:eo swiping:tp:none @prm:tp:none"
						>
							{/* the panel floats inside the popup's padding, so sliding the popup out takes it all the way off */}
							<div className="d:f fd:c g:5 f:1 min-w:0 p:5 oy:auto br:3xl bw:1 bc:border bg:page">
								{picked && <Details picked={picked} />}
							</div>
						</Drawer.Popup>
					</Drawer.Viewport>
				</Drawer.Portal>
			</Drawer.Root>
		</>
	);
}

/** A shade's formats to copy, and whether text reads on it. */
function Details({ picked }: { picked: Picked }) {
	const name = className(picked);
	const family = picked.family[0].toUpperCase() + picked.family.slice(1);
	const tones: [string, string][] = [
		["White text", "#ffffff"],
		["Black text", "#000000"],
	];

	return (
		<>
			<div className="d:f ai:fs jc:sb g:3">
				<div className="d:f fd:c g:1">
					<Drawer.Title className="d:f ai:c g:3 m:0 ff:display fs:xxl fw:400 c:ink">
						<span
							aria-hidden
							className="fs:0 w:5 h:5 br:md bw:1 bc:var(--edge) bg:var(--swatch)"
							style={swatchStyle(picked.shade)}
						/>
						{name}
					</Drawer.Title>
					<Drawer.Description className="m:0 fs:sm c:ink/60">
						{picked.label === "Base"
							? `${family}, the base shade`
							: `${family}, shade ${picked.label} of 12`}
					</Drawer.Description>
				</div>
				<Drawer.Close
					aria-label="Close"
					className="d:f fs:0 ai:c jc:c w:8 h:8 br:9999 bw:1 bc:border bg:surface bs-o:raised c:ink c:p h:bg:hover a:bg:press fv:oc:ink fv:ow:2"
				>
					<Close className="w:4 h:4" />
				</Drawer.Close>
			</div>
			<section className={FRAME}>
				<h3 className={`m:0 ${FRAME_HEAD} fw:500`}>Formats</h3>
				<div className={`d:f fd:c px:1 ${SHEET}`}>
					{colorFormats(picked.shade).map(([label, value]) => (
						<CopyRow key={label} label={label} value={value} />
					))}
				</div>
			</section>
			<section className={FRAME}>
				<h3 className={`m:0 ${FRAME_HEAD} fw:500`}>Contrast</h3>
				<div className={`d:f fd:c px:1 ${SHEET}`}>
					{tones.map(([label, against]) => {
						const ratio = contrast(picked.shade, against);
						const pass = ratio >= 4.5;
						return (
							<div
								key={label}
								className="d:f ai:c jc:sb g:3 px:2 py:2 bbw:1 bc:border lc:bbw:0 fs:sm"
							>
								<span className="c:ink/60">{label}</span>
								<span className="d:f ai:c g:2">
									<span className="ff:m">{ratio.toFixed(1)}</span>
									<span className={pass ? "c:diff-add" : "c:warning"}>
										{pass ? "Passes AA" : "Fails AA"}
									</span>
								</span>
							</div>
						);
					})}
				</div>
			</section>
			<p className="m:0 fs:xs c:ink/60">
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
		<div className="d:f ai:c jc:sb g:3 px:2 py:2 bbw:1 bc:border lc:bbw:0">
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
