import { fill } from "@/lib/wedding-config";

interface Props {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  className?: string;
}

export default function SectionHeading({ eyebrow, title, subtitle, className = "" }: Props) {
  return (
    <header className={`mx-auto max-w-2xl text-center ${className}`}>
      {eyebrow && (
        <p className="mb-3 text-[0.7rem] font-medium tracking-[0.35em] gold-ink uppercase">
          {fill(eyebrow)}
        </p>
      )}
      <h2 className="text-4xl leading-tight text-primary sm:text-5xl md:text-6xl">{fill(title)}</h2>
      {subtitle && (
        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-muted sm:text-base">
          {fill(subtitle)}
        </p>
      )}
    </header>
  );
}
