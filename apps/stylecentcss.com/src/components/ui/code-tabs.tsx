"use client";

import { Button } from "@base-ui/react";
import type { ReactNode } from "react";

export default function CodeTabs<T extends string>({
	tabs,
	active,
	onSelect,
	idPrefix,
	action,
}: {
	tabs: { id: T; label: string }[];
	active: T;
	onSelect: (id: T) => void;
	idPrefix: string;
	action?: ReactNode;
}) {
	return (
		<div className="d:f ai:c g:2 min-h:8 pr:1 pb:1">
			<div
				role="tablist"
				aria-orientation="horizontal"
				className="d:f ai:c g:1 f:1 ox:auto"
			>
				{tabs.map((tab, index) => {
					const selected = tab.id === active;
					return (
						<Button
							key={tab.id}
							role="tab"
							id={`${idPrefix}-tab-${tab.id}`}
							aria-selected={selected}
							aria-controls={`${idPrefix}-panel-${tab.id}`}
							tabIndex={selected ? 0 : -1}
							onClick={() => onSelect(tab.id)}
							onKeyDown={(event) => {
								if (event.key === "ArrowRight") {
									event.preventDefault();
									onSelect(tabs[(index + 1) % tabs.length].id);
								} else if (event.key === "ArrowLeft") {
									event.preventDefault();
									onSelect(tabs[(index - 1 + tabs.length) % tabs.length].id);
								}
							}}
							className={`d:f ai:c h:7 px:3 br:md bw:1 fs:xs ff:m ws:nw c:p tp:c tdu:150 @prm:tp:none fv:oc:ink fv:ow:2 ${
								selected
									? "c:ink bg:page bc:border bs-o:raised"
									: "c:ink/60 h:c:ink bg:transparent bc:transparent"
							}`}
						>
							{tab.label}
						</Button>
					);
				})}
			</div>
			{action}
		</div>
	);
}
