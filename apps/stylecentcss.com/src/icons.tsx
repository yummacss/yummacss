import {
	IconAdjustmentsHorizontal,
	IconArrowsMove,
	IconBook2,
	IconBorderOuter,
	IconBorderRadius,
	IconBox,
	IconKeyframes,
	IconLayout,
	IconLayoutGrid,
	IconPalette,
	IconPhoto,
	IconPointer,
	IconRocket,
	IconSparkles,
	IconStack2,
	IconTransform,
	IconTransitionRight,
	IconTypography,
	IconArrowBackUp,
	IconArrowUpRight,
	IconBook,
	IconBrandGithub,
	IconBrandX,
	IconCheck,
	IconChevronDown,
	IconChevronLeft,
	IconChevronRight,
	IconChevronUp,
	IconCopy,
	IconCornerDownLeft,
	IconAlertTriangle,
	IconCube,
	IconFile,
	IconFolder,
	IconInfoCircle,
	IconLogout,
	IconMarkdown,
	IconPlus,
	IconX,
	IconSearch,
	IconSettings2,
	IconTerminal2,
	type Icon,
	type IconProps,
} from "@tabler/icons-react";

// a 1.5 stroke: Tabler's 2 reads heavy at 16px. See the notes, "Icons at 16px".
const line = (Glyph: Icon) => {
	const Line = (props: IconProps) => <Glyph stroke={1.5} {...props} />;
	return Line;
};

export const Alert = line(IconAlertTriangle);
export const ArrowUpRight = line(IconArrowUpRight);
export const Check = line(IconCheck);
export const ComponentSolid = line(IconCube);
export const Copy = line(IconCopy);
export const FileMd = line(IconMarkdown);
export const Folder = line(IconFolder);
export const GitHub = line(IconBrandGithub);
export const Info = line(IconInfoCircle);
export const LogOut = line(IconLogout);
export const LongArrowDownLeftSolid = line(IconCornerDownLeft);
export const NavArrowDown = line(IconChevronDown);
export const NavArrowLeft = line(IconChevronLeft);
export const NavArrowRight = line(IconChevronRight);
export const NavArrowUp = line(IconChevronUp);
export const OpenBook = line(IconBook);
export const Page = line(IconFile);
export const Close = line(IconX);
export const Plus = line(IconPlus);
export const Search = line(IconSearch);
export const Settings = line(IconSettings2);
export const Terminal = line(IconTerminal2);
export const Twitter = line(IconBrandX);
export const Undo = line(IconArrowBackUp);

export const Book = line(IconBook2);
export const BorderOuter = line(IconBorderOuter);
export const BorderRadius = line(IconBorderRadius);
export const Box = line(IconBox);
export const Grid = line(IconLayoutGrid);
export const Keyframes = line(IconKeyframes);
export const Layout = line(IconLayout);
export const Move = line(IconArrowsMove);
export const Palette = line(IconPalette);
export const Photo = line(IconPhoto);
export const Pointer = line(IconPointer);
export const Rocket = line(IconRocket);
export const Sliders = line(IconAdjustmentsHorizontal);
export const Sparkles = line(IconSparkles);
export const Stack = line(IconStack2);
export const Transform = line(IconTransform);
export const TransitionRight = line(IconTransitionRight);
export const Typography = line(IconTypography);
