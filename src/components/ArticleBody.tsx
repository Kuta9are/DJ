interface ArticleBodyProps {
  content: string;
}

/**
 * Безопасный рендер текста новости без dangerouslySetInnerHTML.
 * Поддерживает абзацы, подзаголовки (## ) и маркированные списки (- ).
 */
export function ArticleBody({ content }: ArticleBodyProps) {
  const blocks = content
    .replace(/\r\n/g, "\n")
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);

  return (
    <div className="space-y-5 text-[1.0625rem] leading-[1.85] text-stone-800">
      {blocks.map((block, index) => {
        if (block.startsWith("## ")) {
          return (
            <h2
              key={index}
              className="pt-4 font-serif text-2xl font-semibold tracking-tight text-ink sm:text-[1.7rem]"
            >
              {block.slice(3).trim()}
            </h2>
          );
        }

        if (block.startsWith("### ")) {
          return (
            <h3
              key={index}
              className="pt-2 font-serif text-xl font-semibold text-ink"
            >
              {block.slice(4).trim()}
            </h3>
          );
        }

        const lines = block.split("\n").map((l) => l.trim());
        const isList = lines.every((l) => l.startsWith("- ") || l.startsWith("• "));
        if (isList) {
          return (
            <ul key={index} className="list-disc space-y-2 pl-6 marker:text-accent">
              {lines.map((line, i) => (
                <li key={i}>{line.replace(/^[-•]\s+/, "")}</li>
              ))}
            </ul>
          );
        }

        return (
          <p key={index} className="whitespace-pre-line">
            {block}
          </p>
        );
      })}
    </div>
  );
}
