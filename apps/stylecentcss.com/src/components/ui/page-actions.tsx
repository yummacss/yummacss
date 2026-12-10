"use client";

import { Button, Menu } from "@base-ui/react";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { MODELS } from "@/components/landing/models";
import { FileMd, NavArrowDown } from "@/icons";
import { CopyGlyph, CopyLabel } from "./copy-glyph";

const SITE = "https://stylecentcss.com";
const { Logo: Claude } = MODELS[0];
const { Logo: GPT } = MODELS[1];

const PART =
	"d:if ai:c g:2 h:8 bw:0 bg:transparent c:ink fs:sm c:p h:bg:hover a:bg:press fv:oc:ink fv:ow:2 fv:oo:-2";
const ITEM =
	"d:f ai:fs g:3 px:2 py:2 br:md fs:sm c:ink td:none c:p os:none highlighted:bg:hover";

/** The page's Markdown path, the chat prompt & a copy action, for both layouts. */
function usePage() {
	const pathname = usePathname().replace(/\/$/, "");
	const [copied, setCopied] = useState(false);
	const md = `${pathname}.md`;
	const ask = encodeURIComponent(
		`Read ${SITE}${md} and answer my questions about it.`,
	);
	const copy = async () => {
		const text = await (await fetch(md)).text();
		await navigator.clipboard.writeText(text);
		setCopied(true);
		setTimeout(() => setCopied(false), 1500);
	};
	return { docs: pathname.startsWith("/docs/"), md, ask, copied, copy };
}

const LINK =
	"d:f ai:c g:2 p:0 b:0 bw:0 bg:transparent fs:sm c:ink/70 td:none ta:l c:p h:c:ink fv:oc:ink fv:ow:2 fv:oo:2";

/** The page's Markdown twin as quiet links, closing the table of contents. */
export function PageLinks() {
	const { docs, md, ask, copied, copy } = usePage();
	if (!docs) return null;
	const out = { target: "_blank", rel: "noopener" };
	return (
		<ul className="d:f fd:c g:2 m:0 p:0 lst:none">
			<li>
				<Button type="button" onClick={copy} className={LINK}>
					<CopyGlyph copied={copied} />
					<CopyLabel copied={copied} idle="Copy page" />
				</Button>
				<span aria-live="polite" className="p:a w:px h:px o:h">
					{copied ? "Copied" : ""}
				</span>
			</li>
			<li>
				<a href={md} className={LINK}>
					<FileMd className="fs:0 w:4 h:4" />
					View as Markdown
				</a>
			</li>
			<li>
				<a href={`https://claude.ai/new?q=${ask}`} {...out} className={LINK}>
					<Claude className="fs:0 w:4 h:4" />
					Open in Claude
				</a>
			</li>
			<li>
				<a href={`https://chatgpt.com/?q=${ask}`} {...out} className={LINK}>
					<GPT className="fs:0 w:4 h:4" />
					Open in ChatGPT
				</a>
			</li>
		</ul>
	);
}

/** The page's Markdown twin, copied or opened in a chat, beside the title. */
export default function PageActions() {
	const { docs, md, ask, copied, copy } = usePage();
	const group = useRef<HTMLSpanElement>(null);
	if (!docs) return null;

	const link = (
		href: string,
		Icon: (props: { className?: string }) => React.ReactNode,
		label: string,
		hint: string,
		external = true,
	) => (
		<Menu.Item
			className={ITEM}
			render={
				<a
					href={href}
					{...(external ? { target: "_blank", rel: "noopener" } : {})}
				/>
			}
		>
			<Icon className="fs:0 w:4 h:4 mt:px" />
			<span className="d:f fd:c">
				{label}
				<span className="fs:xs c:ink/60">{hint}</span>
			</span>
		</Menu.Item>
	);

	return (
		<span
			ref={group}
			className="p:r d:if ai:c o:h bc:border bg:surface bw:1 br:lg bs-o:raised"
		>
			<Button
				type="button"
				onClick={copy}
				aria-label="Copy page as Markdown"
				className={`${PART} px:3`}
			>
				<CopyGlyph copied={copied} />
				<CopyLabel copied={copied} idle="Copy page" />
			</Button>
			<span aria-hidden className="w:px h:5 bg:border" />
			<span aria-live="polite" className="p:a w:px h:px o:h">
				{copied ? "Copied" : ""}
			</span>
			<Menu.Root>
				<Menu.Trigger
					aria-label="More ways to read this page"
					className={`${PART} px:2`}
				>
					<NavArrowDown className="w:4 h:4" />
				</Menu.Trigger>
				<Menu.Portal>
					<Menu.Positioner
						anchor={group}
						sideOffset={6}
						align="start"
						className="zi:20"
					>
						<Menu.Popup
							data-chrome
							className="os:none tp:a tdu:150 ttf:out-quart opening:o:0 opening:s:96 closing:o:0 closing:s:96 @prm:tp:none tor:var(--transform-origin) d:f fd:c min-w:60 p:1 bg:surface bc:border bw:1 br:lg bs-o:raised"
						>
							{link(
								md,
								FileMd,
								"View as Markdown",
								"The plain-text twin of this page",
								false,
							)}
							<span className="h:px my:1 bg:border" />
							{link(
								`https://claude.ai/new?q=${ask}`,
								Claude,
								"Open in Claude",
								"Ask questions about this page",
							)}
							{link(
								`https://chatgpt.com/?q=${ask}`,
								GPT,
								"Open in ChatGPT",
								"Ask questions about this page",
							)}
						</Menu.Popup>
					</Menu.Positioner>
				</Menu.Portal>
			</Menu.Root>
		</span>
	);
}
