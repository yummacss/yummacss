import type { CSSProperties } from "react";
import styles from "./coins.module.css";
import { MODELS } from "./models";

const COINS = [...MODELS, ...MODELS];
const RIM = Array.from({ length: 17 }, (_, i) => i - 8);

/** The hero's glass coins, each carrying the mark of a model the prompt is written for. */
export default function Coins() {
	return (
		<div aria-hidden="true" className={styles.field}>
			{COINS.map(({ name, Logo }, i) => (
				<div
					key={`${name}-${i}`}
					className={styles.coin}
					style={{ "--i": i } as CSSProperties}
				>
					<div className={styles.spin}>
						{RIM.map((z) => (
							<div
								key={z}
								className={styles.rim}
								style={{ "--z": `${z}px` } as CSSProperties}
							/>
						))}
						<div className={styles.face}>
							<Logo />
						</div>
						<div className={`${styles.face} ${styles.back}`}>
							<Logo />
						</div>
					</div>
				</div>
			))}
		</div>
	);
}
