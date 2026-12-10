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
		<ol className="d:f fd:c g:10 my:8 p:0 lst:none">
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
	const parts = React.Children.toArray(children);
	// code fences arrive as `Code` elements carrying the source in a `code` prop
	const code = parts.filter(
		(part) =>
			React.isValidElement<{ code?: unknown }>(part) &&
			typeof part.props.code === "string",
	);
	const text = parts.filter((part) => !code.includes(part));

	return (
		<li className="d:g g:4 @md:gtc:3">
			<div
				className={
					code.length > 0 ? "min-w:0 @md:gc-s:1" : "min-w:0 @md:gc-s:3"
				}
			>
				<span className="d:b fs:xs c:ink/60 fvn:tn">
					Step {stepNumber} of {total}
				</span>
				<p className="m:0 c:ink fw:600">{title}</p>
				<div className="c:ink/80">{text}</div>
			</div>
			{code.length > 0 && (
				<div className="min-w:0 @md:gc-s:2 @md:mt:-4">{code}</div>
			)}
		</li>
	);
}

export default Stepper;
