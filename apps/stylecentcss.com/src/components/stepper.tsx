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
	total?: number;
}

export function Stepper({ children }: StepperProps) {
	const childArray = React.Children.toArray(children).filter(
		React.isValidElement,
	);

	return (
		<ol className="d:f fd:c g:6 my:8 p:0 lst:none">
			{childArray.map((child, i) =>
				React.isValidElement<StepProps & InjectedStepProps>(child)
					? React.cloneElement(child, {
							stepNumber: i + 1,
							total: childArray.length,
						})
					: child,
			)}
		</ol>
	);
}

export function Step({
	children,
	title,
	stepNumber,
	total,
}: StepProps & InjectedStepProps) {
	return (
		<li>
			<span className="d:b fs:xs c:ink/60 fvn:tn">
				Step {stepNumber} of {total}
			</span>
			<p className="m:0 c:ink fw:600">{title}</p>
			<div className="c:ink/80">{children}</div>
		</li>
	);
}

export default Stepper;
