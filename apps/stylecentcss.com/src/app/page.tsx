import type { Metadata } from "next";
import Field from "@/components/landing/field";
import LandingHeader from "@/components/landing/header";
import { HotkeyLink } from "@/components/landing/keys";
import { MODELS } from "@/components/landing/models";
import SkipLink from "@/components/ui/skip-link";

export const metadata: Metadata = {
	alternates: { canonical: "/" },
};

export default function Home() {
	return (
		<div className="d:f fd:c min-h:dvh">
			<SkipLink />

			<div className="bbw:1 bc:border">
				<div className="p:r mx:auto max-w:280 blw:1 brw:1 bc:border">
					<LandingHeader />
				</div>
			</div>

			<main
				id="main"
				className="f:1 d:f fd:c w:100% mx:auto max-w:280 blw:1 brw:1 bc:border @lg:p:r"
			>
				<section className="p:r zi:10 d:f fd:c jc:sb g:10 px:6 py:10 bg:page @lg:p:a @lg:t:0 @lg:b:0 @lg:r:0 @lg:w:115 @lg:px:10 @lg:py:12 @lg:blw:1 @lg:bc:border">
					<ul
						aria-label="Works with"
						className="d:f ai:c g:3 m:0 p:0 lst:none c:ink us:none pe:none"
					>
						{MODELS.map(({ name, Logo }) => (
							<li
								key={name}
								className="d:f ai:c jc:c w:14 h:14 o:h bg:surface bc:border bw:1 br:xxl bs-o:raised"
							>
								<Logo
									role="img"
									aria-hidden={false}
									aria-label={name}
									className="fs:0 w:18 h:18"
								/>
							</li>
						))}
					</ul>
					<div className="d:f fd:c g:6">
						<h1 className="m:0 ff:display fw:400 fs:4xl lh:1 c:ink @sm:fs:5xl">
							The lightest CSS your agent will ever write
						</h1>
						<p className="m:0 fs:sm lh:5 ls:3 c:ink/70">
							Let your agent write the styles while Stylecent ships them as one
							lightweight stylesheet with the full power of atomic CSS
						</p>
						<div className="d:f fd:c g:2 @lg:ai:fs">
							<HotkeyLink href="/docs/get-started" hotkey="G" primary>
								Get started
							</HotkeyLink>
							<HotkeyLink href="/docs/installation" hotkey="D">
								Read the docs
							</HotkeyLink>
						</div>
					</div>
				</section>

				<div className="p:r h:80 btw:1 bc:border @lg:p:a @lg:t:0 @lg:b:0 @lg:l:0 @lg:r:115 @lg:h:auto @lg:btw:0">
					<Field />
				</div>
			</main>
		</div>
	);
}
