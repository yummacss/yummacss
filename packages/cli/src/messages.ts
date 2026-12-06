// every sentence the CLI prints, grouped by command
import { c, plural } from "./ui";

const kb = (bytes: number) => `${(bytes / 1024).toFixed(1)} KB`;

export const m = {
	cli: {
		unknownOption: (option = "") => `Unknown option ${option}.`,
		unknownCommand: (command = "") => `Unknown command "${command}".`,
		seeHelp: "Run stylecent --help.",
	},

	help: (version: string) => {
		const row = (name: string, text: string) =>
			`  ${c.accent(name.padEnd(22))}${text}`;

		return `
${c.bold("stylecent")} ${c.dim(`v${version}`)}  Builds the CSS your classes use.

${c.bold("Usage")}  stylecent <command> [options]

${c.bold("Commands")}
${row("init, i", "Write stylecent.config.mjs")}
${row("build, b", "Build the CSS once")}
${row("watch, w", "Build, then rebuild on every change")}
${row("lint, l", "Find classes Stylecent does not generate")}

${c.bold("Options")}
${row("-c, --config <path>", "A config other than stylecent.config.mjs")}
${row("-a, --allow <classes>", "lint: classes to accept, comma separated")}
${row("--force", "init: replace stylecent.config.mjs")}
`;
	},

	config: {
		missing: (file: string) =>
			`No ${file} here. Run ${c.accent("stylecent init")} to create one.`,
		invalid: (file: string, reason: string) =>
			`${file} is not a valid config. ${reason}`,
		noOutput: (file: string) =>
			`${file} has no output, so there is nowhere to write the CSS.`,
	},

	init: {
		exists: (file: string) =>
			`${file} exists. ${c.accent("--force")} replaces it.`,
		next: () =>
			`Run ${c.accent("stylecent build")}, or ${c.accent("stylecent watch")} while you work`,
	},

	build: {
		scanned: (files: number, classes: number) =>
			`${plural(files, "file")}, ${plural(classes, "class")}`,
		written: (file: string, bytes: number) => `${file} ${c.dim(kb(bytes))}`,
		done: (ms: number) => `Built in ${ms} ms`,
	},

	watch: {
		waiting: "Waiting for changes. Ctrl+C stops.",
		rebuilt: (file: string, output: string, bytes: number, ms: number) =>
			`${file} ${c.dim("changed,")} ${output} ${c.dim(`${kb(bytes)} in ${ms} ms`)}`,
		failed: (reason: string) => `${reason} Fix it and save again.`,
	},

	lint: {
		clean: "Every class is one Stylecent generates.",
		invalid: (n: number) => `${plural(n, "class")} Stylecent does not generate`,
		suggestion: (name: string, near?: string) =>
			near ? `${name} ${c.dim("did you mean")} ${near}?` : name,
		allow: () =>
			`Fix them, or accept your own with ${c.accent('--allow "class-a,class-b"')}`,
	},
};
