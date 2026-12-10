"use client";

import { Menu } from "@base-ui/react";
import { type LetterKey, useHotkey } from "@tanstack/react-hotkeys";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type ReactNode, useState } from "react";
import { Check, Copy, NavArrowDown } from "@/icons";

const BUTTON =
	"d:if ai:c jc:c g:3 h:11 px:5 fs:sm td:none bw:1 br:lg fv:oc:ink fv:ow:2";
const PRIMARY =
	"bg:brand bc:transparent c:white bs-o:tactile h:bg:brand/95 a:bs-o:tactile-press a:tty:px";
const SECONDARY =
	"bg:surface bc:border c:ink bs-o:raised h:bg:hover a:bg:press";

/** The key that triggers a button, drawn inside it. */
function Key({ hotkey, primary }: { hotkey: LetterKey; primary?: boolean }) {
	return (
		<kbd
			aria-hidden="true"
			className={`d:none ai:c jc:c w:5 h:5 bw:1 br:sm ff:body fs:xs @sm:d:if ${primary ? "bc:white/40 c:white/80" : "bc:border c:ink/60"}`}
		>
			{hotkey}
		</kbd>
	);
}

interface HotkeyLinkProps {
	href: string;
	hotkey: LetterKey;
	primary?: boolean;
	className?: string;
	children: ReactNode;
}

/** A link that its key also follows, wherever focus is outside a field. */
export function HotkeyLink({
	href,
	hotkey,
	primary,
	className = BUTTON,
	children,
}: HotkeyLinkProps) {
	const router = useRouter();
	useHotkey(hotkey, () => router.push(href));

	return (
		<Link
			href={href}
			aria-keyshortcuts={hotkey}
			className={`${className} ${primary ? PRIMARY : SECONDARY}`}
		>
			{children}
			<Key hotkey={hotkey} primary={primary} />
		</Link>
	);
}

const SITE = "https://stylecentcss.com";

const prompt = (rules: string) =>
	`Set up Stylecent in this project. Follow ${SITE}/docs/installation.md and pick the Vite plugin, PostCSS or the CLI to match the build. Then save ${SITE}/agents.md as ${rules}, adding it to the end if the file exists.`;

const AGENTS = [
	{
		name: "Claude",
		rules: "CLAUDE.md",
		logo: <img src="/logos/claude.svg" alt="" className="w:4 h:4" />,
	},
	{
		name: "Gemini",
		rules: "GEMINI.md",
		logo: <img src="/logos/gemini.svg" alt="" className="w:4 h:4" />,
	},
	{ name: "OpenCode", rules: "AGENTS.md", logo: <OpenCode /> },
];

/** OpenCode's mark, drawn in the text color so it reads in both themes. */
function OpenCode() {
	return (
		<svg aria-hidden="true" viewBox="128 96 256 320" className="w:4 h:4">
			<path d="M320 224V352H192V224H320Z" fill="currentColor" opacity={0.4} />
			<path
				fill="currentColor"
				fillRule="evenodd"
				d="M384 416H128V96H384V416ZM320 160H192V352H320V160Z"
			/>
		</svg>
	);
}

/** A menu that copies the setup prompt for the chosen agent. Its key opens it. */
export function CopyPrompt({ hotkey }: { hotkey: LetterKey }) {
	const [open, setOpen] = useState(false);
	const [copied, setCopied] = useState<string | null>(null);
	useHotkey(hotkey, () => setOpen(true));

	const copy = async (name: string, rules: string) => {
		await navigator.clipboard.writeText(prompt(rules));
		setCopied(name);
		setTimeout(() => setCopied(null), 1500);
	};

	return (
		<Menu.Root open={open} onOpenChange={setOpen}>
			<Menu.Trigger
				aria-keyshortcuts={hotkey}
				className={`${BUTTON} ${PRIMARY} ff:body`}
			>
				{copied ? <Check className="w:4 h:4" /> : <Copy className="w:4 h:4" />}
				{copied ? `Copied for ${copied}` : "Copy the setup prompt"}
				<NavArrowDown className="w:4 h:4" />
				<Key hotkey={hotkey} primary />
			</Menu.Trigger>
			<Menu.Portal>
				<Menu.Positioner sideOffset={6} align="start" className="zi:20">
					<Menu.Popup
						data-chrome
						className="os:none tp:o tdu:150 ttf:eo opening:o:0 closing:o:0 @prm:tp:none d:f fd:c min-w:var(--anchor-width) p:1 bg:surface bc:border bw:1 br:lg bs-o:raised"
					>
						{AGENTS.map(({ name, rules, logo }) => (
							<Menu.Item
								key={name}
								onClick={() => copy(name, rules)}
								className="d:f ai:c g:3 h:9 px:3 br:md fs:sm c:ink c:p os:none highlighted:bg:hover"
							>
								{logo}
								{name}
								<span className="ml:auto pl:4 fs:xs c:ink/60">{rules}</span>
							</Menu.Item>
						))}
					</Menu.Popup>
				</Menu.Positioner>
			</Menu.Portal>
		</Menu.Root>
	);
}
