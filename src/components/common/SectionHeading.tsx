import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  description?: string;
  onNavy?: boolean;
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  onNavy,
  className,
}: SectionHeadingProps) {
  return (
    <div className={cn("mx-auto max-w-2xl text-center", className)}>
      <p
        className={cn(
          "text-sm font-semibold uppercase tracking-wider",
          onNavy ? "text-brand-green" : "text-primary",
        )}
      >
        {eyebrow}
      </p>
      <h2
        className={cn(
          "mt-3 text-3xl font-bold sm:text-4xl",
          onNavy ? "text-navy-foreground" : "text-navy",
        )}
      >
        {title}
      </h2>
      {description ? (
        <p className={cn("mt-4 text-lg", onNavy ? "text-navy-muted" : "text-muted-foreground")}>
          {description}
        </p>
      ) : null}
    </div>
  );
}
