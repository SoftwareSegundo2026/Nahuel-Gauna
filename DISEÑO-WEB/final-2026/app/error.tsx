"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="site-shell error-page" role="alert">
      <section className="notice error-state">
        <p className="eyebrow">ALGO NO SALIÓ COMO ESPERÁBAMOS</p>
        <h1 className="page-title">
          No pudimos cargar esta parte de CineClub.
        </h1>
        <p>
          Tu cuenta y tus entradas siguen protegidas. Podés volver a intentar.
        </p>
        <button className="button button-primary" onClick={reset} type="button">
          Intentar de nuevo
        </button>
      </section>
    </main>
  );
}
