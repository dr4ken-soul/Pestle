import type { ReactNode } from "react";

type IconProps = { size?: 20 | 24; className?: string };

/**
 * Draws the shared frame for every hand-authored icon.
 * @param props Size, class and paths.
 * @returns A decorative SVG.
 */
function Icon({ size = 20, className, children }: IconProps & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24" width={size} height={size} className={className} aria-hidden="true" fill="none"
      stroke="currentColor" strokeWidth={1.75} strokeLinecap="square" strokeLinejoin="miter"
    >
      {children}
    </svg>
  );
}

/** Camera body with a lens. @param props Icon props. @returns The icon. */
export function CameraIcon(props: IconProps) {
  return <Icon {...props}><path d="M3 7h4l2-3h6l2 3h4v13H3z" /><circle cx="12" cy="13" r="4" /></Icon>;
}

/** Arrow pointing left. @param props Icon props. @returns The icon. */
export function BackIcon(props: IconProps) {
  return <Icon {...props}><path d="M20 12H5M11 5l-7 7 7 7" /></Icon>;
}

/** Cross. @param props Icon props. @returns The icon. */
export function CloseIcon(props: IconProps) {
  return <Icon {...props}><path d="M5 5l14 14M19 5L5 19" /></Icon>;
}

/** Arrow leaving a tray. @param props Icon props. @returns The icon. */
export function ShareIcon(props: IconProps) {
  return <Icon {...props}><path d="M12 15V4M7 8l5-5 5 5M4 13v7h16v-7" /></Icon>;
}

/** Plus sign. @param props Icon props. @returns The icon. */
export function PlusIcon(props: IconProps) {
  return <Icon {...props}><path d="M12 5v14M5 12h14" /></Icon>;
}

/** Minus sign. @param props Icon props. @returns The icon. */
export function MinusIcon(props: IconProps) {
  return <Icon {...props}><path d="M5 12h14" /></Icon>;
}

/** Exclamation mark in a circle. @param props Icon props. @returns The icon. */
export function AlertIcon(props: IconProps) {
  return <Icon {...props}><circle cx="12" cy="12" r="9" /><path d="M12 7v6M12 16.5v.5" /></Icon>;
}

/** Tick. @param props Icon props. @returns The icon. */
export function CheckIcon(props: IconProps) {
  return <Icon {...props}><path d="M4 13l5 5L20 6" /></Icon>;
}

/** Three bars, for the menu button. @param props Icon props. @returns The icon. */
export function MenuIcon(props: IconProps) {
  return <Icon {...props}><path d="M4 7h16M4 12h16M4 17h16" /></Icon>;
}

/** Verdict glyph for banned: a circle with a diagonal bar. @param props Icon props. @returns The icon. */
export function BannedGlyph(props: IconProps) {
  return <Icon {...props}><circle cx="12" cy="12" r="9" /><path d="M6 18L18 6" /></Icon>;
}

/** Verdict glyph for highly hazardous: a triangle with a bar. @param props Icon props. @returns The icon. */
export function HazardGlyph(props: IconProps) {
  return <Icon {...props}><path d="M12 3.5L21.5 20h-19zM12 10v5" /></Icon>;
}

/** Verdict glyph for not on the lists: a square with a tick. @param props Icon props. @returns The icon. */
export function ClearGlyph(props: IconProps) {
  return <Icon {...props}><path d="M4 4h16v16H4zM8 12.5l3 3 5.5-7" /></Icon>;
}

/** Arrow curling to the left. @param props Icon props. @returns The icon. */
export function TurnLeftIcon(props: IconProps) {
  return <Icon {...props}><path d="M4 5v6h6M4.5 11A8 8 0 1 1 6 17.5" /></Icon>;
}

/** Arrow curling to the right. @param props Icon props. @returns The icon. */
export function TurnRightIcon(props: IconProps) {
  return <Icon {...props}><path d="M20 5v6h-6M19.5 11A8 8 0 1 0 18 17.5" /></Icon>;
}
