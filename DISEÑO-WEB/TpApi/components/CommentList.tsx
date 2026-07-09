import { Comment } from "@/types/comment";

interface CommentListProps {
  comments: Comment[];
}

function formatDate(iso: string) {
  const date = new Date(iso);
  return date.toLocaleString("es-AR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function StarDisplay({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <span key={s} className={s <= rating ? "text-yellow-400" : "text-gray-600"}>
          ★
        </span>
      ))}
    </div>
  );
}

export default function CommentList({ comments }: CommentListProps) {
  if (comments.length === 0) {
    return (
      <p className="text-center text-gray-500 py-10">
        Todavía no hay comentarios. ¡Sé el primero!
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {comments.map((c) => (
        <article
          key={c.id}
          className="bg-gray-800 rounded-xl p-5 shadow border border-gray-700/50"
        >
          <header className="flex items-start justify-between gap-4 mb-2">
            <h3 className="text-gray-100 font-semibold text-sm leading-tight">{c.title}</h3>
            <time
              dateTime={c.createdAt}
              className="text-gray-500 text-xs whitespace-nowrap shrink-0"
            >
              {formatDate(c.createdAt)}
            </time>
          </header>
          <StarDisplay rating={c.rating ?? 0} />
          <p className="text-gray-400 text-sm leading-relaxed mt-2">{c.detail}</p>
        </article>
      ))}
    </div>
  );
}
