"use client";

import { renderMathTextHtml } from "@/lib/mathText";

export default function MathText({
  children,
  className = "",
}: {
  children: string;
  className?: string;
}) {
  return (
    <span
      className={className}
      dangerouslySetInnerHTML={{ __html: renderMathTextHtml(children) }}
    />
  );
}
