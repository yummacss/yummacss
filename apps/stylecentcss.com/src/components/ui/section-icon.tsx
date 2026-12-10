import {
	Book,
	BorderOuter,
	BorderRadius,
	Box,
	Grid,
	Keyframes,
	Layout,
	Move,
	Palette,
	Photo,
	Pointer,
	Rocket,
	Sliders,
	Sparkles,
	Stack,
	Transform,
	TransitionRight,
	Typography,
} from "@/icons";

const ICONS: Record<string, typeof Book> = {
	"Get Started": Rocket,
	Customization: Sliders,
	Animation: Keyframes,
	Background: Photo,
	"Border & Outline": BorderOuter,
	"Radius & Corner": BorderRadius,
	"Box Model": Box,
	Colors: Palette,
	Effects: Sparkles,
	"Flexbox & Grid": Grid,
	Interactivity: Pointer,
	Layout,
	Positioning: Move,
	Transform,
	Transition: TransitionRight,
	Typography,
	Handbook: Book,
	Variants: Stack,
};

/** A sidebar section's icon, dimmed beside its title; nothing for a title without one. */
export default function SectionIcon({ title }: { title: string }) {
	const Glyph = ICONS[title];
	return Glyph ? <Glyph aria-hidden className="fs:0 w:4 h:4 c:ink/60" /> : null;
}
