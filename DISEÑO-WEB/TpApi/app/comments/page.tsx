"use client";

import { useState, useEffect, useCallback } from "react";
import CommentForm from "@/components/CommentForm";
import CommentList from "@/components/CommentList";
import { Comment } from "@/types/comment";

export default function CommentsPage() {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(false);

  const fetchComments = useCallback(async () => {
    setFetchError(false);
    try {
      const res = await fetch("/api/comments", { cache: "no-store" });
      if (!res.ok) throw new Error("Error al cargar los comentarios");
      const data = await res.json();
      setComments(data);
    } catch {
      setFetchError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchComments();
  }, [fetchComments]);

  return (
    <section className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-yellow-400 mb-1">Comentarios</h1>
        <p className="text-gray-400 text-sm">
          ¡Dejá tu opinión sobre las películas que viste!
        </p>
      </header>

      <div className="mb-8">
        <CommentForm onCommentAdded={fetchComments} />
      </div>

      <div>
        <h2 className="text-lg font-semibold text-gray-200 mb-4">Comentarios publicados</h2>
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-gray-800 rounded-xl p-5 animate-pulse h-24" />
            ))}
          </div>
        ) : fetchError ? (
          <p className="text-center text-red-400 py-10">
            No se pudieron cargar los comentarios. Intentá de nuevo más tarde.
          </p>
        ) : (
          <CommentList comments={comments} />
        )}
      </div>
    </section>
  );
}
