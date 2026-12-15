import { ICONS, type IconName } from "./icon-paths";

/** Ícone Material Symbols Rounded (inline SVG, decorativo por padrão). */
export function Icon({ name, size = 24, className = "", label }: { name: IconName; size?: number; className?: string; label?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 -960 960 960"
      fill="currentColor"
      className={`shrink-0 ${className}`}
      aria-hidden={label ? undefined : true}
      role={label ? "img" : undefined}
      aria-label={label}
      focusable="false"
      data-icone={name}
    >
      <path d={ICONS[name]} />
    </svg>
  );
}
