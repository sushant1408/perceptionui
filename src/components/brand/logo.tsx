import { LOGO, frontLayerPath } from "@/components/brand/logo-geometry";

type LogoMarkProps = {
  size?: number;
  className?: string;
  /** Accessible name. Without it the mark is decorative and hidden from screen readers. */
  title?: string;
};

/** The Depth mark in the current theme's logo colors. */
export function LogoMark({ size = 24, className, title }: LogoMarkProps) {
  const a11y = title ? { role: "img", "aria-label": title } : { "aria-hidden": true };
  return (
    <svg width={size} height={size} viewBox={LOGO.viewBox} className={className} {...a11y}>
      <rect
        x={LOGO.back.x}
        y={LOGO.back.y}
        width={LOGO.size}
        height={LOGO.size}
        rx={LOGO.radius}
        fill="var(--color-logo-back)"
      />
      <path d={frontLayerPath()} fillRule="evenodd" fill="var(--color-logo-front)" />
    </svg>
  );
}

type LogoProps = { size?: number; className?: string };

/** Mark plus "perceptionui" wordmark. The wordmark is real text, so it names the logo for screen readers. */
export function Logo({ size = 22, className }: LogoProps) {
  return (
    <span
      data-logo=""
      className={`inline-flex items-center gap-2 font-sans text-base font-semibold tracking-[-0.045em] text-foreground ${className ?? ""}`}
    >
      <LogoMark size={size} />
      <span>perceptionui</span>
    </span>
  );
}
