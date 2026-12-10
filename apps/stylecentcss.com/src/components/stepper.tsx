"use client";

import React from "react";

interface StepperProps {
	children: React.ReactNode;
}

interface StepProps {
	children: React.ReactNode;
	title?: string;
}

interface InjectedStepProps {
	stepNumber?: number;
}

export function Stepper({ children }: StepperProps) {
	const childArray = React.Children.toArray(children);

	return (
		<ol className="d:f fd:c g:4 my:6 p:0 lst:none">
			{childArray.map((child, i) => {
				if (React.isValidElement<StepProps & InjectedStepProps>(child)) {
					return React.cloneElement(child, {
						stepNumber: i + 1,
					});
				}
				return child;
			})}
		</ol>
	);
}

export function Step({
	children,
	title,
	stepNumber,
}: StepProps & InjectedStepProps) {
	return (
		<li className="d:f g:3">
			<span
				aria-hidden
				className="fs:0 w:10 ff:display fs:3xl fw:300 lh:1 c:ink/40 fvn:tn"
			>
				{stepNumber}
			</span>
			<div className="f:1 min-w:0">
				<p className="m:0 c:ink fw:600">{title}</p>
				<div className="c:ink/80">{children}</div>
			</div>
		</li>
	);
}

export default Stepper;
