import Link from "next/link";
import { redirect } from "next/navigation";
import { CineClubLogo } from "@/components/CineClubLogo";
import { getSessionUser } from "@/lib/services/session";
import {
  getUserReservations,
  getShowtime,
} from "@/lib/repositories/reservations";
import { TicketQr } from "@/components/TicketQr";
import { CancelTicketButton } from "@/components/CancelTicketButton";
import { LogoutButton } from "@/components/LogoutButton";
import { MobileNav } from "@/components/MobileNav";

export const dynamic = "force-dynamic";

export default async function TicketsPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (user.role !== "alumno") redirect("/forbidden");
  const tickets = await getUserReservations(user.id);
  const ticketsWithShowtimes = await Promise.all(
    tickets.map(async (ticket) => ({
      ticket,
      showtime: await getShowtime(ticket.showtime_id),
    })),
  );
  return (
    <main className="site-shell">
      <header className="topbar">
        <CineClubLogo />
        <nav className="main-nav">
          <Link href="/">Cartelera</Link>
          <Link className="active" href="/tickets">
            Mis entradas
          </Link>
        </nav>
        <LogoutButton email={user.email} />
      </header>
      <section className="section tickets-section">
        <p className="eyebrow">TU HISTORIAL DE CINE</p>
        <h1 className="page-title">Mis entradas</h1>
        <p className="page-intro">Tus compras y códigos QR, siempre a mano.</p>
        {tickets.length === 0 ? (
          <div className="notice">
            <strong>Todavía no tenés entradas.</strong>
            <p>Elegí una película de la cartelera para reservar tus butacas.</p>
            <Link className="button button-primary" href="/">
              Explorar cartelera
            </Link>
          </div>
        ) : (
          <div className="tickets-list">
            {ticketsWithShowtimes.map(({ ticket, showtime }) => {
              const seats = JSON.parse(ticket.seat_ids) as string[];
              return (
                <article
                  className={`ticket-card ${ticket.status}`}
                  key={ticket.id}
                >
                  <div className="ticket-detail">
                    <p className="eyebrow">
                      {ticket.status === "confirmed"
                        ? "ENTRADA CONFIRMADA"
                        : ticket.status === "held"
                          ? "RESERVA TEMPORAL"
                          : ticket.status === "cancelled"
                            ? "COMPRA CANCELADA"
                            : "RESERVA VENCIDA"}
                    </p>
                    <h2>
                      {showtime
                        ? new Intl.DateTimeFormat("es-AR", {
                            dateStyle: "medium",
                            timeStyle: "short",
                          }).format(new Date(showtime.starts_at))
                        : "Función"}
                    </h2>
                    <p>
                      {showtime?.auditorium ?? "Sala 1"} · Butacas{" "}
                      {seats.join(", ")}
                    </p>
                    {ticket.purchase_code && (
                      <p className="purchase-code">
                        Código: <strong>{ticket.purchase_code}</strong>
                      </p>
                    )}
                    {ticket.status === "confirmed" &&
                      ticket.purchase_code &&
                      showtime && (
                        <CancelTicketButton
                          purchaseCode={ticket.purchase_code}
                        />
                      )}
                  </div>
                  {ticket.purchase_code && (
                    <TicketQr
                      value={`CineClub|${ticket.purchase_code}|${ticket.showtime_id}|${seats.join(",")}`}
                    />
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
      <footer className="footer">
        <CineClubLogo />
        <p>Sede Bolívar · Sala 1 · Una sala para encontrarnos.</p>
        <small>Diseño Web · ISFDyT N° 27 · 2026</small>
      </footer>
      <MobileNav active="tickets" profileHref="/tickets" />
    </main>
  );
}
