import type { CSSProperties } from "react";
import Logomark from "../ui/logomark";
import styles from "./circuit.module.css";
import { MODELS } from "./models";

const TILE =
	"bg:surface bc:border bw:1 br:xl bs-o:raised c:ink us:none pe:none";

// the board is 400 by 300; each node sits on its centre
const at = (x: number, y: number, s: number) =>
	({ "--x": x, "--y": y, "--s": s }) as CSSProperties;

const INS = [70, 150, 230].map((y) => `M 92 ${y} C 140 ${y}, 130 150, 168 150`);
const OUT = "M 232 150 L 306 150";

/** The finished app, drawn as a small window. */
function App() {
	return (
		<svg viewBox="0 0 40 32" aria-hidden="true">
			<rect
				x="1"
				y="1"
				width="38"
				height="30"
				rx="5"
				fill="none"
				strokeWidth="1.5"
				className="s:ink/30"
			/>
			<circle cx="6" cy="6" r="1.4" className="f:ink/30" />
			<circle cx="10" cy="6" r="1.4" className="f:ink/30" />
			<rect x="6" y="12" width="16" height="4" rx="2" className="f:mark" />
			<rect
				x="6"
				y="19"
				width="28"
				height="2.5"
				rx="1.25"
				className="f:ink/20"
			/>
			<rect
				x="6"
				y="24"
				width="20"
				height="2.5"
				rx="1.25"
				className="f:ink/20"
			/>
		</svg>
	);
}

/** The hero: the agents write through Stylecent and its linter, and out comes the app. */
export default function Circuit() {
	return (
		<div aria-hidden="true" className={styles.stage}>
			<div className={styles.board}>
				<svg viewBox="0 0 400 300" className={styles.wires}>
					{[...INS, OUT].map((d) => (
						<path
							key={d}
							d={d}
							pathLength={100}
							className={`${styles.wire} s:border`}
						/>
					))}
					{INS.map((d, i) => (
						<path
							key={d}
							d={d}
							pathLength={100}
							className={`${styles.pulse} s:mark`}
							style={{ "--i": i } as CSSProperties}
						/>
					))}
					<path
						d={OUT}
						pathLength={100}
						className={`${styles.pulse} ${styles.out} s:mark`}
					/>
				</svg>

				{MODELS.map(({ name, Logo }, i) => (
					<div
						key={name}
						className={`${styles.node} ${TILE}`}
						style={at(70, [70, 150, 230][i], 44)}
					>
						<Logo />
					</div>
				))}

				<div
					className={`${styles.node} ${TILE} bs-o:tactile`}
					style={at(200, 150, 64)}
				>
					<Logomark />
					<span className={`${styles.label} fs:xs c:ink/60`}>
						Stylecent & its linter
					</span>
				</div>

				<div className={`${styles.node} ${TILE}`} style={at(338, 150, 64)}>
					<App />
					<span className={`${styles.label} fs:xs c:ink/60`}>Your app</span>
				</div>
			</div>
		</div>
	);
}
