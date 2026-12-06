"use client";

import { useEffect, useState } from "react";
import GradientASCII from "./gradient-ascii";

/** The landing page's field of class initials, fading into blue on either scheme. */
export default function Field() {
	const [dark, setDark] = useState(false);

	useEffect(() => {
		const query = window.matchMedia("(prefers-color-scheme: dark)");
		const update = () => setDark(query.matches);
		update();
		query.addEventListener("change", update);
		return () => query.removeEventListener("change", update);
	}, []);

	return (
		<GradientASCII
			key={dark ? "dark" : "light"}
			shape="pinch"
			colors={
				dark
					? ["oklch(0.22 0.041 257)", "#172554", "#1d4ed8", "#2563eb"]
					: ["#f8fafc", "#bfdbfe", "#60a5fa", "#2563eb"]
			}
			characters=" .:dfjcsbp"
			cellSize={22}
			glyphOpacity={1}
			gradientOpacity={0.25}
			fontFamily="Inter, sans-serif"
			lightMode={!dark}
			mouseInteraction={false}
			intro={false}
			flicker={0.1}
		/>
	);
}
