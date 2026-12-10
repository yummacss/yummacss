"use client";

import { Button } from "@base-ui/react";
import { clsx } from "clsx";
import { useHotkey } from "@tanstack/react-hotkeys";
import { lazy, Suspense, useState } from "react";
import { GitHub, Search } from "@/icons";
import { ver } from "@/utils/version";
import { loadSearchIndex } from "@/utils/search-data";
import { SECONDARY } from "./controls";
import HomeMark from "./home-mark";
import type { NavSection } from "./mobile-sheet";
import { SearchDialog } from "./search-dialog";

const preloadSearch = () => {
	loadSearchIndex().catch(() => {});
};

const MobileSheet = lazy(() => import("./mobile-sheet"));

// below @lg the page runs up to the navbar with no line between
const BASE = "p:f ix:0 t:0 zi:10 bg:page/70 bf-b:md bc:border @lg:bbw:1";

interface NavbarProps {
	className?: string;
	/** The phone menu's sections, built on the server; without them there is no menu button. */
	menu?: NavSection[];
}

export default function Navbar({ className, menu }: NavbarProps) {
	const [searchOpen, setSearchOpen] = useState(false);
	const [isSidebarOpen, setIsSidebarOpen] = useState(false);

	useHotkey("Mod+K", () => setSearchOpen(true));

	return (
		<>
			<header className={clsx(BASE, className)}>
				<div className="mx:auto px:6 py:2 max-w:clamp(40rem,80vw,96rem)">
					<nav className="d:f ai:c jc:sb g:4 @lg:d:g @lg:gtc:3">
						<HomeMark className="fs:lg fw:600 c:ink" />

						<div className="d:none @lg:d:f jc:c">
							<Button
								type="button"
								onClick={() => setSearchOpen(true)}
								onPointerEnter={preloadSearch}
								onFocus={preloadSearch}
								aria-label="Search, Ctrl + K"
								aria-keyshortcuts="Control+K Meta+K"
								className={`d:f ai:c jc:sb g:3 w:100% max-w:96 h:9 pl:3 pr:2 fs:sm ${SECONDARY}`}
							>
								<span className="d:f ai:c g:2 c:ink/60">
									<Search className="w:4 h:4" />
									Search the docs
								</span>
								<kbd className="px:1 bc:border bw:1 br:sm c:ink/70 fs:xs us:none">
									Ctrl K
								</kbd>
							</Button>
						</div>

						<div className="d:f ai:c jc:fe g:2">
							<a
								href="https://github.com/stylecent/stylecentcss/releases"
								aria-label={`Version ${ver}, release notes`}
								className="d:none @sm:d:if ai:c h:7 px:2 br:9999 bc:border bw:1 ff:m fs:xs c:ink/70 td:none h:c:ink fv:oc:ink fv:ow:2"
							>
								v{ver}
							</a>
							<a
								href="https://github.com/stylecent/stylecentcss"
								aria-label="GitHub"
								className={`d:none @lg:d:f ai:c jc:c w:9 h:9 ${SECONDARY}`}
							>
								<GitHub className="w:4 h:4" />
							</a>

							{menu && (
								<Button
									type="button"
									onClick={() => setIsSidebarOpen(true)}
									aria-expanded={isSidebarOpen}
									className="d:if ai:c g:2 h:8 px:2 bg:transparent bw:0 c:ink/80 fs:sm us:none h:bg:surface a:bg:hover @lg:d:none fv:oc:ink fv:ow:2"
								>
									<Search className="fs:0 w:4 h:4" />
									Navigation
								</Button>
							)}
						</div>
					</nav>
				</div>
			</header>

			<SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />

			{menu && (
				<Suspense fallback={null}>
					<MobileSheet
						isOpen={isSidebarOpen}
						onClose={() => setIsSidebarOpen(false)}
						menu={menu}
					/>
				</Suspense>
			)}
		</>
	);
}
