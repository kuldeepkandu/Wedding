export default function Ornament({ glyph = "❦", className = "" }: { glyph?: string; className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`mx-auto flex items-center justify-center gap-3 text-secondary ${className}`}
    >
      <span className="h-px w-12 bg-gradient-to-r from-transparent to-secondary/70" />
      <span className="text-lg leading-none">{glyph}</span>
      <span className="h-px w-12 bg-gradient-to-l from-transparent to-secondary/70" />
    </div>
  );
}
