import type { ReactNode } from "react";

type Props = { eyebrow: string; title: ReactNode; description?: string; align?: "left" | "center" };

export default function SectionHeading({ eyebrow, title, description, align = "center" }: Props) {
  return (
    <div
      className={`section-heading ${align === "left" ? "section-heading-left" : ""}`}
    >
      <span className="eyebrow">
        <i />
        {eyebrow}
        <i />
      </span>
      <h2>{title}</h2>
      {description && <p>{description}</p>}
    </div>
  );
}
