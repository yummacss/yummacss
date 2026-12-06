"use client";

import Link from "next/link";

/** The name, linking to the landing page. */
export default function HomeMark({ className }: { className: string }) {
	return (
		<Link href="/" className="d:b w:fc td:none fv:oc:ink fv:ow:2">
			<span className={className}>stylecentcss</span>
		</Link>
	);
}
