import type { ReactNode } from "react";
import { Alert, Info } from "@/icons";

type Kind = "note" | "warning";

// built like a code block: a card with a title row naming the kind in its color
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
		<aside
			aria-label={title ?? label}
			className="my:6 o:h bc:border bg:surface bw:1 br:xl bs-o:raised"
		>
			<span
				aria-hidden
				className={`d:f ai:c g:2 px:4 py:2 bbw:1 bc:border fs:sm fw:600 ${tone}`}
			>
				<Icon className="w:4 h:4" />
				{title ?? label}
			</span>
			<div className="d:f fd:c px:4">{children}</div>
		</aside>
	);
}

export const Note = ({ children }: { children: ReactNode }) => (
	<Admonition kind="note">{children}</Admonition>
);
export const Warning = ({ children }: { children: ReactNode }) => (
	<Admonition kind="warning">{children}</Admonition>
);
