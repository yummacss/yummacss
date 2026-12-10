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
	isLast?: boolean;
}

export function Stepper({ children }: StepperProps) {
	const childArray = React.Children.toArray(children);

	return (
		<ol className="d:f fd:c my:6 p:0 lst:none">
			{childArray.map((child, i) => {
				if (React.isValidElement<StepProps & InjectedStepProps>(child)) {
					return React.cloneElement(child, {
						stepNumber: i + 1,
						isLast: i === childArray.length - 1,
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
	isLast,
}: StepProps & InjectedStepProps) {
	return (
		<li className="d:f g:4">
			<div aria-hidden className="d:f fd:c ai:c fs:0">
				<span className="d:f ai:c jc:c w:6 h:6 br:md bw:1 bc:border bg:page bs-o:raised ff:m fs:xs fw:600 c:ink">
					{stepNumber}
				</span>
				{!isLast && <span className="f:1 w:px mt:1 bg:border" />}
			</div>
			<div className={`f:1 min-w:0 ${isLast ? "" : "pb:6"}`}>
				<p className="m:0 c:ink fw:600">{title}</p>
				<div className="c:ink/80">{children}</div>
			</div>
		</li>
	);
}

export default Stepper;
