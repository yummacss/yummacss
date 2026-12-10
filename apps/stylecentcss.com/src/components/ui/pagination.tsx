"use client";

import { Button } from "@base-ui/react/button";
import Link from "next/link";
import { NavArrowLeft, NavArrowRight } from "@/icons";
import { SECONDARY } from "./controls";

interface Props {
	previous: { slug: string; title: string } | null;
	next: { slug: string; title: string } | null;
	basePath: string;
}

export default function Pagination({ previous, next, basePath }: Props) {
	if (!previous && !next) {
		return null;
	}

	return (
		<div className="d:f fs:0 ai:c g:2">
			{previous && (
				<Button
					nativeButton={false}
					render={<Link href={`${basePath}/${previous.slug}`} />}
					aria-label={`Previous: ${previous.title}`}
					className={`d:f ai:c jc:c w:8 h:8 ${SECONDARY}`}
				>
					<NavArrowLeft className="w:4 h:4" />
				</Button>
			)}

			{next && (
				<Button
					nativeButton={false}
					render={<Link href={`${basePath}/${next.slug}`} />}
					aria-label={`Next: ${next.title}`}
					className={`d:f ai:c jc:c w:8 h:8 ${SECONDARY}`}
				>
					<NavArrowRight className="w:4 h:4" />
				</Button>
			)}
		</div>
	);
}
