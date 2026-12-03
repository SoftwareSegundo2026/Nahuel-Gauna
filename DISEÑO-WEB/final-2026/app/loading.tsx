export default function Loading() {
  return (
    <main className="site-shell loading-shell" aria-label="Cargando CineClub">
      <header className="topbar">
        <div className="skeleton skeleton-brand" />
        <div className="skeleton skeleton-nav" />
      </header>
      <section className="hero loading-hero" aria-hidden="true">
        <div className="skeleton skeleton-poster" />
        <div className="loading-copy">
          <div className="skeleton skeleton-line short" />
          <div className="skeleton skeleton-title" />
          <div className="skeleton skeleton-line" />
          <div className="skeleton skeleton-line medium" />
          <div className="skeleton skeleton-button" />
        </div>
      </section>
      <section className="section" aria-hidden="true">
        <div className="skeleton skeleton-section-title" />
        <div className="movie-grid">
          {Array.from({ length: 5 }, (_, index) => (
            <div className="skeleton skeleton-card" key={index} />
          ))}
        </div>
      </section>
    </main>
  );
}
