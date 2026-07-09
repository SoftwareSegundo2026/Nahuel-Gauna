"use client";

import { useState } from "react";

interface CommentFormProps {
  onCommentAdded: () => void;
}

export default function CommentForm({ onCommentAdded }: CommentFormProps) {
  const [title, setTitle] = useState("");
  const [detail, setDetail] = useState("");
  const [rating, setRating] = useState(0);
  const [hovered, setHovered] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (rating === 0) {
      setError("Por favor seleccioná una puntuación");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, detail, rating }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Error al guardar el comentario");
      }

      setTitle("");
      setDetail("");
      setRating(0);
      onCommentAdded();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error inesperado");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-gray-800 rounded-xl p-6 shadow-lg"
      noValidate
    >
      <h2 className="text-lg font-semibold text-yellow-400 mb-4">Dejar un comentario</h2>

      {error && (
        <div role="alert" className="bg-red-900/50 border border-red-700 text-red-300 rounded-lg px-4 py-3 mb-4 text-sm">
          {error}
        </div>
      )}

      <div className="mb-4">
        <label htmlFor="comment-title" className="block text-gray-300 text-sm font-medium mb-1">
          Título <span className="text-yellow-400">*</span>
        </label>
        <input
          id="comment-title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Rapidos y Furiosos 10"
          maxLength={100}
          required
          className="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-gray-100 placeholder-gray-600 text-sm focus:outline-none focus:border-yellow-400 transition-colors"
        />
      </div>

      <div className="mb-5">
        <label htmlFor="comment-detail" className="block text-gray-300 text-sm font-medium mb-1">
          Detalle <span className="text-yellow-400">*</span>
        </label>
        <textarea
          id="comment-detail"
          value={detail}
          onChange={(e) => setDetail(e.target.value)}
          placeholder="Muy buena pelicula, la recomiendo! "
          rows={4}
          maxLength={500}
          required
          className="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-gray-100 placeholder-gray-600 text-sm focus:outline-none focus:border-yellow-400 transition-colors resize-none"
        />
        <p className="text-gray-600 text-xs mt-1 text-right">{detail.length}/500</p>
      </div>

      <div className="mb-5">
        <label htmlFor="comment-rating" className="block text-gray-300 text-sm font-medium mb-2">
          Puntuación <span className="text-yellow-400">*</span>
        </label>
        <div id="comment-rating" className="flex gap-1" role="group" aria-label="Puntuación">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              onMouseEnter={() => setHovered(star)}
              onMouseLeave={() => setHovered(0)}
              className={`text-2xl transition-colors ${
                star <= (hovered || rating) ? "text-yellow-400" : "text-gray-600"
              }`}
            >
              ★
            </button>
          ))}
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-yellow-400 hover:bg-yellow-300 text-gray-950 font-semibold py-2 px-4 rounded-lg transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
      >
        {loading ? "Guardando..." : "Publicar comentario"}
      </button>
    </form>
  );
}
