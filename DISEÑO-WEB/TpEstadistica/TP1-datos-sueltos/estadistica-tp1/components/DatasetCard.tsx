import Link from "next/link";

interface DatasetCardProps {
  id: string;
  titulo: string;
  descripcion: string;
  cantidad: number;
}

export default function DatasetCard({
  id,
  titulo,
  descripcion,
  cantidad,
}: DatasetCardProps) {
  return (
    <Link
      href={`/dataset/${id}`}
      className="block h-full rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
    >
      <article className="group bg-card border border-line p-6 h-full flex flex-col gap-3 transition-colors hover:border-accent">
        <span className="h-0.5 w-8 bg-accent transition-all group-hover:w-12" />
        <h2 className="font-serif text-xl text-ink">{titulo}</h2>
        <p className="text-sm text-ink-muted flex-1 leading-relaxed">
          {descripcion}
        </p>
        <span className="text-xs uppercase tracking-wide text-accent font-semibold">
          {cantidad} datos
        </span>
      </article>
    </Link>
  );
}
