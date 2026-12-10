import type { ReactNode } from "react";
import { Alert, Info } from "@/icons";
import { FRAME, FRAME_HEAD, SHEET } from "./ui/inset";

type Kind = "note" | "warning";

// built like a code block: the kind named in the frame, the text on the sheet
const KINDS: Record<Kind, { label: string; tone: string; Icon: typeof Info }> =
	{
		note: { label: "Note", tone: "c:accent", Icon: Info },
		warning: { label: "Warning", tone: "c:warning", Icon: Alert },
	};

interface Props {
	kind?: Kind;
	title?: string;
	children: ReactNode;
}

export default function Admonition({ kind = "note", title, children }: Props) {
	const { label, tone, Icon } = KINDS[kind] ?? KINDS.note;

	return (
		<aside aria-label={title ?? label} className={`my:6 ${FRAME}`}>
			<span aria-hidden className={`${FRAME_HEAD} fw:600 ${tone}`}>
				<Icon className="w:4 h:4" />
				{title ?? label}
			</span>
			<div className={`d:f fd:c px:4 ${SHEET}`}>{children}</div>
		</aside>
	);
}

export const Note = ({ children }: { children: ReactNode }) => (
	<Admonition kind="note">{children}</Admonition>
);
export const Warning = ({ children }: { children: ReactNode }) => (
	<Admonition kind="warning">{children}</Admonition>
);
