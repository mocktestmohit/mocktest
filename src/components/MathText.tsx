"use client";

import katex from "katex";
import "katex/dist/katex.min.css";

export function MathText({ text }: { text: string }) {
  // Split by $...$ for inline KaTeX
  const parts = text.split(/(\$[^$]+\$)/g);

  return (
    <span>
      {parts.map((part, idx) => {
        if (part.startsWith("$") && part.endsWith("$") && part.length > 2) {
          const expr = part.slice(1, -1);
          try {
            const html = katex.renderToString(expr, {
              throwOnError: false,
              displayMode: false,
            });
            return (
              <span
                key={idx}
                dangerouslySetInnerHTML={{ __html: html }}
                className="inline-block align-middle"
              />
            );
          } catch {
            return <span key={idx}>{part}</span>;
          }
        }
        return <span key={idx}>{part}</span>;
      })}
    </span>
  );
}
