import { cn } from "@/lib/utils";

type SectionTitleProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
};

export function SectionTitle({
  eyebrow,
  title,
  description,
  align = "left"
}: SectionTitleProps) {
  return (
    <div className={cn("space-y-4", align === "center" && "text-center")}>
      {eyebrow ? (
        <p className="text-sm font-semibold uppercase tracking-[0.26em] text-muted">
          {eyebrow}
        </p>
      ) : null}
      <div className="space-y-3">
        <h2 className="max-w-3xl font-[family-name:var(--font-display)] text-4xl leading-[0.96] tracking-[-0.04em] text-balance sm:text-5xl">
          {title}
        </h2>
        {description ? (
          <p className="max-w-2xl text-lg leading-8 text-muted">{description}</p>
        ) : null}
      </div>
    </div>
  );
}
