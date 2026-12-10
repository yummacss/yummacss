"use client";

import Link from "next/link";
import Logomark from "./logomark";

/** The mark & the name, linking to the landing page. */
export default function HomeMark({ className }: { className: string }) {
	return (
		<Link href="/" className="d:f ai:c g:2 w:fc td:none fv:oc:ink fv:ow:2">
			<Logomark className="fs:0 w:6 h:7" />
			<span className={className}>stylecentcss</span>
		</Link>
	);
}
