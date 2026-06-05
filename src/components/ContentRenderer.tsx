import type { Block } from "@/lib/content";

interface ContentRendererProps {
  blocks: Block[];
}

function parseInline(text: string): React.ReactNode {
  // Bold: **text**
  const parts = text.split(/(\*\*.*?\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    }
    return part;
  });
}

export default function ContentRenderer({ blocks }: ContentRendererProps) {
  return (
    <div className="content-blocks">
      {blocks.map((block) => {
        switch (block.type) {
          case "heading":
            if (block.level === 2) {
              return (
                <h2
                  key={block.id}
                  className="block-heading block-heading--h2"
                  id={block.content?.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "")}
                >
                  {block.content}
                </h2>
              );
            }
            return (
              <h3
                key={block.id}
                className="block-heading block-heading--h3"
                id={block.content?.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "")}
              >
                {block.content}
              </h3>
            );

          case "paragraph":
            return (
              <p key={block.id} className="block-paragraph">
                {parseInline(block.content ?? "")}
              </p>
            );

          case "list":
            return (
              <ul key={block.id} className="block-list" role="list">
                {(block.items ?? []).map((item, idx) => (
                  <li key={idx} className="block-list__item">
                    <span>{parseInline(item)}</span>
                  </li>
                ))}
              </ul>
            );

          case "callout":
            const emoji = block.variant === "tip" ? "💡" : "🎯";
            return (
              <aside
                key={block.id}
                className={`block-callout block-callout--${block.variant ?? "tip"}`}
                role="note"
              >
                <span className="block-callout__emoji" aria-hidden="true">{emoji}</span>
                <div className="block-callout__body">
                  {block.title && (
                    <div className="block-callout__title">{block.title}</div>
                  )}
                  <div className="block-callout__text">
                    {parseInline(block.content ?? "")}
                  </div>
                </div>
              </aside>
            );

          case "quote":
            return (
              <blockquote key={block.id} className="block-quote">
                &ldquo;{block.content}&rdquo;
                {block.attribution && (
                  <cite className="block-quote__attribution">— {block.attribution}</cite>
                )}
              </blockquote>
            );

          case "divider":
            return <hr key={block.id} style={{ border: "none", borderTop: "1px solid var(--border)", margin: "var(--space-md) 0" }} />;

          default:
            return null;
        }
      })}
    </div>
  );
}
