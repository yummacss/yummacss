"use client";

import { useEffect, useState } from "react";
import GradientASCII from "./gradient-ascii";

/** The landing page's field, on the component's defaults in the brand blues. */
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
			colors={
				dark
					? ["#1d4ed8", "#eef4ff", "#93b4f5", "#5b8cff"]
					: ["#ffffff", "#bfdbfe", "#60a5fa", "#2563eb"]
			}
			lightMode={!dark}
		/>
	);
}
