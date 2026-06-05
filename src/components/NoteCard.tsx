import Link from "next/link";
import type { PageMeta } from "@/lib/content";

interface NoteCardProps {
  page: PageMeta;
}

export default function NoteCard({ page }: NoteCardProps) {
  const isLC = page.section === "leaving-cert";
  return (
    <Link
      href={`/${page.section}/${page.slug}`}
      className={`note-card${isLC ? "" : " note-card--jc"}`}
      aria-label={`Read notes: ${page.title}`}
    >
      <div className="note-card__icon-wrap">
        <span className="note-card__icon" aria-hidden="true">{page.icon}</span>
      </div>
      <div className="note-card__title">{page.title}</div>
      <p className="note-card__desc">{page.description}</p>
      <div className="note-card__footer">
        <span className={`note-card__tag${isLC ? "" : " note-card__tag--jc"}`}>
          {isLC ? "Leaving Cert" : "Junior Cycle"}
        </span>
        <span className="note-card__arrow" aria-hidden="true">→</span>
      </div>
    </Link>
  );
}
