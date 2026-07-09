import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { Comment } from "@/types/comment";

const COMMENTS_FILE = path.join(process.cwd(), "data", "comments.json");

async function readComments(): Promise<Comment[]> {
  try {
    const raw = await fs.readFile(COMMENTS_FILE, "utf-8");
    return JSON.parse(raw) as Comment[];
  } catch {
    return [];
  }
}

export async function GET() {
  const comments = await readComments();
  const sorted = [...comments].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  return NextResponse.json(sorted);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { title, detail, rating } = body as { title?: string; detail?: string; rating?: number };

  if (typeof rating !== "number" || rating < 1 || rating > 5) {
    return NextResponse.json({ error: "La puntuación debe ser entre 1 y 5" }, { status: 400 });
  }
  const safeRating = Math.round(rating);

  if (!title || typeof title !== "string" || title.trim().length === 0) {
    return NextResponse.json({ error: "El título es obligatorio" }, { status: 400 });
  }
  if (title.trim().length > 100) {
    return NextResponse.json({ error: "El título no puede superar los 100 caracteres" }, { status: 400 });
  }
  if (!detail || typeof detail !== "string" || detail.trim().length === 0) {
    return NextResponse.json({ error: "El detalle es obligatorio" }, { status: 400 });
  }
  if (detail.trim().length > 500) {
    return NextResponse.json({ error: "El detalle no puede superar los 500 caracteres" }, { status: 400 });
  }

  const comments = await readComments();
  const newComment: Comment = {
    id: crypto.randomUUID(),
    title: title.trim(),
    detail: detail.trim(),
    rating: safeRating,
    createdAt: new Date().toISOString(),
  };

  comments.push(newComment);
  try {
    await fs.writeFile(COMMENTS_FILE, JSON.stringify(comments, null, 2), "utf-8");
  } catch {
    return NextResponse.json({ error: "Error al guardar el comentario" }, { status: 500 });
  }

  return NextResponse.json(newComment, { status: 201 });
}
