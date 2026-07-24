export default function Logo({ size = "md", mark = false, className = "" }) {
  const sizes = {
    sm: { icon: 24, text: "text-xs", gap: "gap-1.5" },
    md: { icon: 28, text: "text-sm", gap: "gap-2.5" },
    lg: { icon: 36, text: "text-base", gap: "gap-3" },
  };

  const { icon, text, gap } = sizes[size] ?? sizes.md;

  return (
    <span className={`flex items-center ${gap} ${className}`}>
      {/* Icon */}
      <img
        src="/logo.svg"
        alt="OpenDrive logo"
        width={icon}
        height={icon}
        className="shrink-0 select-none"
        draggable={false}
      />

      {!mark && (
        <span
          className={`${text} font-semibold tracking-tight text-text-base leading-none select-none`}
        >
          OpenDrive
        </span>
      )}
    </span>
  );
}
