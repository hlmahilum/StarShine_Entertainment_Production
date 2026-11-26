import type { ReactNode } from "react";
function format(value: string): ReactNode[] {
  return value
    .split(/(\*\*[^*]+\*\*|\[[^\]]+\]\(https:\/\/[^\s)]+\))/g)
    .map((part, i) => {
      if (part.startsWith("**") && part.endsWith("**"))
        return <strong key={i}>{part.slice(2, -2)}</strong>;
      const match = part.match(/^\[([^\]]+)\]\((https:\/\/[^\s)]+)\)$/);
      if (match)
        return (
          <a key={i} className="text-link" href={match[2]}>
            {match[1]}
          </a>
        );
      return part;
    });
}
export function RichText({ value }: { value: string }) {
  return (
    <div className="stack">
      {value
        .split(/\n\s*\n/)
        .filter(Boolean)
        .map((block, i) => {
          if (block.startsWith("## "))
            return <h2 key={i}>{format(block.slice(3))}</h2>;
          if (block.split("\n").every((line) => line.startsWith("- ")))
            return (
              <ul key={i} className="list-disc pl-6">
                {block.split("\n").map((line, index) => (
                  <li key={index}>{format(line.slice(2))}</li>
                ))}
              </ul>
            );
          return (
            <p key={i} className="prose-text">
              {format(block)}
            </p>
          );
        })}
    </div>
  );
}
