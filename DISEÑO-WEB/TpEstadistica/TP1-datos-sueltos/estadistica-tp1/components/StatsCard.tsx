interface StatsCardProps {
  label: string;
  value: string;
  unidad?: string;
  descripcion?: string;
}

export default function StatsCard({
  label,
  value,
  unidad,
  descripcion,
}: StatsCardProps) {
  return (
    <div className="bg-card border border-line p-5 flex flex-col gap-1">
      <span className="text-xs uppercase tracking-[0.15em] text-ink-muted">
        {label}
      </span>
      <span className="font-serif text-3xl text-accent">
        {value}
        {unidad && (
          <span className="text-sm text-ink-muted font-sans ml-1">
            {unidad}
          </span>
        )}
      </span>
      {descripcion && (
        <p className="text-xs text-ink-muted mt-1 leading-relaxed">
          {descripcion}
        </p>
      )}
    </div>
  );
}
