"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import SectionIcon from "./section-icon";
import Scroller from "@/components/ui/scroller";
import { useReveal } from "@/utils/reveal";

interface NavItem {
	slug: string;
	title: string;
	/** The release that added the page, when it is the newest one. */
	since?: string;
}

// the release that added a page, on its right, while that release is the newest
export function Since({ version }: { version: string }) {
	return (
		<span
			aria-hidden
			className="ml:auto d:if ai:c h:5 px:2 bg:hover bc:border bw:1 br:9999 c:ink/70 fs:xs fvn:tn"
		>
			{version}
		</span>
	);
}

interface NavGroup {
	title: string;
	items: NavItem[];
}

interface NavSection {
	title: string;
	entries: (NavItem | NavGroup)[];
}

interface Props {
	sections: NavSection[];
	basePath: string;
}

export default function SidebarNav({ sections, basePath }: Props) {
	const pathname = usePathname();
	const { viewport, active } = useReveal(pathname);

	return (
		<aside className="d:none @lg:d:b @lg:gc-s:3 @lg:pt:20">
			<Scroller
				viewportRef={viewport}
				className="p:st t:20 max-h:calc(100dvh-5rem)"
				viewportClassName="d:f fd:c g:8 mx:-2 px:2 pb:12"
			>
				{sections.map((section) => (
					<div key={section.title} className="d:f fd:c g:3">
						<h3 className="d:f ai:c g:2 fs:sm fw:500 c:ink">
							<SectionIcon title={section.title} />
							{section.title}
						</h3>
						<ul className="d:f fd:c g:2">
							{section.entries.map((entry) => {
								if ("slug" in entry) {
									const href = `${basePath}/${entry.slug}`;
									const isActive = pathname === href;
									return (
										<li
											key={entry.slug}
											ref={isActive ? active : undefined}
											className="d:f ai:c g:3"
										>
											<Link
												href={href}
												className={`p:r d:if ai:c g:3 px:2 py:1 my:-1 ml:-2 br:9999 fs:sm fv:oc:ink fv:oo:2 fv:ow:2 ${isActive ? "c:accent fw:500" : "c:ink/70 h:c:accent"}`}
											>
												{entry.title}
												{entry.since && (
													<span className="p:a w:px h:px o:h">
														, new in {entry.since}
													</span>
												)}
											</Link>
											{entry.since && <Since version={entry.since} />}
										</li>
									);
								}

								const group = entry as NavGroup;
								return (
									<li key={group.title} className="d:f fd:c g:2">
										<span className="c:ink/60 fs:sm">{group.title}</span>
										<ul className="d:f fd:c g:1">
											{group.items.map((child) => {
												const href = `${basePath}/${child.slug}`;
												const isActive = pathname === href;
												return (
													<li
														key={child.slug}
														ref={isActive ? active : undefined}
														className="d:f ai:c g:3"
													>
														<Link
															href={href}
															className={`p:r d:if ai:c g:3 px:2 py:1 my:-1 ml:-2 br:9999 fs:sm fv:oc:ink fv:oo:2 fv:ow:2 ${isActive ? "c:accent fw:500" : "c:ink/70 h:c:accent"}`}
														>
															{child.title}
															{child.since && (
																<span className="p:a w:px h:px o:h">
																	, new in {child.since}
																</span>
															)}
														</Link>
														{child.since && <Since version={child.since} />}
													</li>
												);
											})}
										</ul>
									</li>
								);
							})}
						</ul>
					</div>
				))}
			</Scroller>
		</aside>
	);
}
