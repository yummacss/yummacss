"use client";

import { type LetterKey, useHotkey } from "@tanstack/react-hotkeys";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";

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

/** Follows a link on its key; a component so a link with no key registers none. */
function Follow({ hotkey, href }: { hotkey: LetterKey; href: string }) {
	const router = useRouter();
	useHotkey(hotkey, () => router.push(href));
	return null;
}

interface HotkeyLinkProps {
	href: string;
	hotkey?: LetterKey;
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
	return (
		<Link
			href={href}
			aria-keyshortcuts={hotkey}
			className={`${className} ${primary ? PRIMARY : SECONDARY}`}
		>
			{children}
			{hotkey && <Key hotkey={hotkey} primary={primary} />}
			{hotkey && <Follow hotkey={hotkey} href={href} />}
		</Link>
	);
}
