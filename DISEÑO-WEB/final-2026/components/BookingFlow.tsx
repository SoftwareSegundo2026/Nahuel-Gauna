"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useBookingStore } from "@/lib/store/booking";

type Showtime = { id: string; starts_at: string; auditorium: string };
type Availability = { occupied: string[] };

function showTime(value: string) {
  return new Intl.DateTimeFormat("es-AR", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export function BookingFlow({
  movieId,
  showtimes,
  initialShowtimeId,
}: {
  movieId: number;
  showtimes: Showtime[];
  initialShowtimeId?: string;
}) {
  const router = useRouter();
  const operationLock = useRef(false);
  const expiryHandled = useRef<string | null>(null);
  const initialShowtimeApplied = useRef(false);
  const [occupied, setOccupied] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const [pendingSeat, setPendingSeat] = useState("");
  const [switching, setSwitching] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [restoring, setRestoring] = useState(true);
  const [reservation, setReservation] = useState<{
    id: string;
    expires_at: string | null;
  } | null>(null);
  const [confirmed, setConfirmed] = useState<{ purchase_code: string } | null>(
    null,
  );
  const [expires, setExpires] = useState(10);
  const {
    showtimeId,
    selectedSeats,
    setMovie,
    setShowtime,
    toggleSeat,
    setSelectedSeats,
    clear,
  } = useBookingStore();

  useEffect(() => {
    setMovie(movieId);
  }, [movieId, setMovie]);
  useEffect(() => {
    if (!initialShowtimeId) return;
    const state = useBookingStore.getState();
    if (state.movieId !== movieId) return;
    if (!state.showtimeId) {
      setShowtime(initialShowtimeId);
      initialShowtimeApplied.current = true;
      return;
    }
    if (state.showtimeId === initialShowtimeId) {
      initialShowtimeApplied.current = true;
      return;
    }
    if (initialShowtimeApplied.current || restoring || operationLock.current)
      return;

    initialShowtimeApplied.current = true;
    operationLock.current = true;
    setSwitching(true);
    setRestoring(true);
    void (async () => {
      try {
        if (reservation) {
          const response = await fetch("/api/reservations/release", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ reservationId: reservation.id }),
          });
          if (!response.ok && response.status !== 409) {
            setMessage(
              "No se pudo liberar la selección anterior. Intentá nuevamente.",
            );
            return;
          }
        }
        setShowtime(initialShowtimeId);
        setReservation(null);
        setExpires(10);
        setConfirmed(null);
        setMessage("");
      } catch {
        setMessage("No se pudo cambiar de función. Intentá nuevamente.");
      } finally {
        operationLock.current = false;
        setSwitching(false);
        setRestoring(false);
      }
    })();
  }, [
    initialShowtimeId,
    movieId,
    reservation,
    restoring,
    setShowtime,
    showtimeId,
  ]);
  useEffect(() => {
    if (!showtimeId) return;
    let active = true;
    Promise.all([
      fetch(`/api/showtimes?showtimeId=${encodeURIComponent(showtimeId)}`),
      fetch(`/api/reservations?showtimeId=${encodeURIComponent(showtimeId)}`),
    ])
      .then(async ([availabilityResponse, reservationResponse]) => {
        const availability =
          (await availabilityResponse.json()) as Availability;
        const recovery = (await reservationResponse.json()) as {
          reservation?: {
            id: string;
            expires_at: string;
            seatIds: string[];
          } | null;
          error?: string;
        };
        if (!active) return;
        if (!availabilityResponse.ok || !reservationResponse.ok) {
          setMessage(
            recovery.error ??
              "No se pudo recuperar la reserva. Recargá la página.",
          );
          return;
        }
        setOccupied(availability.occupied);
        if (recovery.reservation) {
          setReservation({
            id: recovery.reservation.id,
            expires_at: recovery.reservation.expires_at,
          });
          setSelectedSeats(recovery.reservation.seatIds);
        } else {
          setReservation(null);
          setSelectedSeats([]);
        }
      })
      .catch(() => {
        if (active)
          setMessage(
            "No se pudo actualizar la disponibilidad. Recargá la página.",
          );
      })
      .finally(() => {
        if (active) setRestoring(false);
      });
    return () => {
      active = false;
    };
  }, [showtimeId, setSelectedSeats]);
  useEffect(() => {
    if (!reservation?.expires_at || !showtimeId) return;
    let active = true;
    const update = () => {
      const remaining =
        new Date(reservation.expires_at!).getTime() - Date.now();
      setExpires(Math.max(0, Math.ceil(remaining / 60000)));
      if (
        remaining > 0 ||
        expiryHandled.current === reservation.id ||
        operationLock.current ||
        pendingSeat ||
        switching ||
        confirming
      )
        return;
      expiryHandled.current = reservation.id;
      Promise.all([
        fetch(`/api/showtimes?showtimeId=${encodeURIComponent(showtimeId)}`),
        fetch(`/api/reservations?showtimeId=${encodeURIComponent(showtimeId)}`),
      ])
        .then(async ([availabilityResponse, reservationResponse]) => {
          const availability =
            (await availabilityResponse.json()) as Availability;
          const recovery = (await reservationResponse.json()) as {
            reservation?: {
              id: string;
              expires_at: string;
              seatIds: string[];
            } | null;
          };
          if (!active) return;
          if (!availabilityResponse.ok || !reservationResponse.ok) {
            expiryHandled.current = null;
            setMessage("No se pudo verificar el vencimiento del bloqueo.");
            return;
          }
          setOccupied(availability.occupied);
          if (recovery.reservation) {
            expiryHandled.current = null;
            if (
              reservation.id !== recovery.reservation.id ||
              reservation.expires_at !== recovery.reservation.expires_at
            )
              setReservation({
                id: recovery.reservation.id,
                expires_at: recovery.reservation.expires_at,
              });
            setSelectedSeats(recovery.reservation.seatIds);
            setExpires(
              Math.max(
                0,
                Math.ceil(
                  (new Date(recovery.reservation.expires_at).getTime() -
                    Date.now()) /
                    60000,
                ),
              ),
            );
          } else {
            setReservation(null);
            setSelectedSeats([]);
            setExpires(0);
            setMessage(
              "El bloqueo venció. Volvé a elegir tus butacas para continuar.",
            );
          }
        })
        .catch(() => {
          if (active) {
            expiryHandled.current = null;
            setMessage("No se pudo verificar el vencimiento del bloqueo.");
          }
        });
    };
    const initialUpdate = window.setTimeout(update, 0);
    const timer = window.setInterval(update, 15_000);
    return () => {
      active = false;
      window.clearTimeout(initialUpdate);
      window.clearInterval(timer);
    };
  }, [
    reservation,
    showtimeId,
    pendingSeat,
    switching,
    confirming,
    setSelectedSeats,
  ]);

  async function toggleReservation(seatId: string) {
    if (
      !showtimeId ||
      operationLock.current ||
      pendingSeat ||
      restoring ||
      switching ||
      confirming ||
      confirmed
    )
      return;
    setMessage("");
    const wasSelected = selectedSeats.includes(seatId);
    if (wasSelected) {
      const nextSeats = selectedSeats.filter((seat) => seat !== seatId);
      if (!reservation) {
        toggleSeat(seatId);
        return;
      }
      operationLock.current = true;
      setPendingSeat(seatId);
      try {
        if (nextSeats.length === 0) {
          const response = await fetch("/api/reservations/release", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ reservationId: reservation.id }),
          });
          if (response.ok) {
            toggleSeat(seatId);
            setReservation(null);
            setExpires(10);
            setOccupied((current) => current.filter((seat) => seat !== seatId));
          } else
            setMessage(
              "No se pudo liberar la butaca; puede que la reserva haya vencido.",
            );
        } else {
          const response = await fetch("/api/reservations", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({
              showtimeId,
              reservationId: reservation.id,
              seatIds: nextSeats,
            }),
          });
          const body = (await response.json()) as {
            reservation?: { id: string; expires_at: string | null };
            error?: string;
          };
          if (response.ok && body.reservation) {
            toggleSeat(seatId);
            setReservation(body.reservation);
            setOccupied((current) => current.filter((seat) => seat !== seatId));
          } else setMessage(body.error ?? "No se pudo actualizar la reserva.");
        }
      } catch {
        setMessage("No se pudo actualizar la reserva. Intentá nuevamente.");
      } finally {
        operationLock.current = false;
        setPendingSeat("");
      }
      return;
    }
    if (selectedSeats.length >= 6) {
      setMessage("El máximo es 6 butacas por compra.");
      return;
    }
    const before = [...selectedSeats];
    operationLock.current = true;
    toggleSeat(seatId);
    setPendingSeat(seatId);
    try {
      const response = await fetch("/api/reservations", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          showtimeId,
          reservationId: reservation?.id,
          seatIds: [...before, seatId],
        }),
      });
      const body = (await response.json()) as {
        reservation?: { id: string; expires_at: string | null };
        error?: string;
      };
      if (!response.ok || !body.reservation) {
        setSelectedSeats(before);
        setMessage(body.error ?? "No se pudo bloquear la butaca.");
        const latest = await fetch(
          `/api/showtimes?showtimeId=${encodeURIComponent(showtimeId)}`,
        )
          .then((res) => res.json() as Promise<Availability>)
          .catch(() => null);
        if (latest) setOccupied(latest.occupied);
        return;
      }
      setReservation(body.reservation);
      setOccupied((current) => [...new Set([...current, seatId])]);
    } catch {
      setSelectedSeats(before);
      setMessage("No se pudo bloquear la butaca. Intentá nuevamente.");
    } finally {
      operationLock.current = false;
      setPendingSeat("");
    }
  }

  async function confirmPurchase() {
    if (!reservation || operationLock.current || switching || confirming)
      return;
    operationLock.current = true;
    setConfirming(true);
    try {
      const response = await fetch("/api/reservations/confirm", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ reservationId: reservation.id }),
      });
      const body = (await response.json()) as {
        reservation?: { purchase_code: string };
        error?: string;
      };
      if (!response.ok || !body.reservation?.purchase_code) {
        setMessage(body.error ?? "No se pudo confirmar la compra.");
        return;
      }
      setConfirmed({ purchase_code: body.reservation.purchase_code });
      setExpires(10);
      clear();
    } catch {
      setMessage("No se pudo confirmar la compra. Intentá nuevamente.");
    } finally {
      operationLock.current = false;
      setConfirming(false);
    }
  }

  async function chooseShowtime(nextShowtimeId: string) {
    if (
      nextShowtimeId === showtimeId ||
      operationLock.current ||
      switching ||
      confirming ||
      (showtimeId !== null && restoring)
    )
      return;
    operationLock.current = true;
    setSwitching(true);
    setRestoring(true);
    try {
      if (reservation) {
        const response = await fetch("/api/reservations/release", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ reservationId: reservation.id }),
        });
        if (!response.ok && response.status !== 409) {
          setMessage(
            "No se pudo liberar la selección actual. Intentá otra vez.",
          );
          setRestoring(false);
          return;
        }
      }
      setShowtime(nextShowtimeId);
      setReservation(null);
      setExpires(10);
      setConfirmed(null);
      setMessage("");
    } catch {
      setMessage("No se pudo cambiar de función. Intentá nuevamente.");
      setRestoring(false);
    } finally {
      operationLock.current = false;
      setSwitching(false);
    }
  }

  return (
    <section className="booking-panel" aria-labelledby="booking-heading">
      <div className="booking-heading">
        <div>
          <p className="eyebrow">TU PRÓXIMA SALIDA</p>
          <h2 id="booking-heading">Elegí una función</h2>
        </div>
        <span className="booking-price">
          $ 5.500 <small>por entrada</small>
        </span>
      </div>
      <div
        className="showtime-options"
        role="group"
        aria-label="Funciones disponibles"
      >
        {showtimes.map((showtime) => (
          <button
            key={showtime.id}
            className={`showtime-option ${showtimeId === showtime.id ? "chosen" : ""}`}
            type="button"
            disabled={
              switching ||
              Boolean(pendingSeat) ||
              confirming ||
              Boolean(showtimeId && restoring)
            }
            onClick={() => void chooseShowtime(showtime.id)}
          >
            <strong>{showTime(showtime.starts_at)}</strong>
            <small>{showtime.auditorium}</small>
          </button>
        ))}
      </div>
      <p className="screen-label">PANTALLA</p>
      <div className="screen-curve" aria-hidden="true" />
      <div className="seat-map" role="group" aria-label="Mapa de butacas">
        {Array.from({ length: 6 }, (_, row) => (
          <div className="seat-row" key={row}>
            <span className="row-label">{String.fromCharCode(65 + row)}</span>
            {Array.from({ length: 8 }, (_, col) => {
              const seatId = `${String.fromCharCode(65 + row)}${String(col + 1).padStart(2, "0")}`;
              const isSelected = selectedSeats.includes(seatId);
              const isOccupied = occupied.includes(seatId) && !isSelected;
              return (
                <button
                  className={`seat ${isOccupied ? "occupied" : ""} ${isSelected ? "selected" : ""}`}
                  key={seatId}
                  type="button"
                  aria-label={`Fila ${String.fromCharCode(65 + row)}, butaca ${col + 1}${isOccupied ? ", ocupada" : isSelected ? ", seleccionada" : ", libre"}`}
                  aria-pressed={isSelected}
                  disabled={
                    !showtimeId ||
                    restoring ||
                    switching ||
                    isOccupied ||
                    Boolean(pendingSeat) ||
                    confirming ||
                    Boolean(confirmed)
                  }
                  onClick={() => void toggleReservation(seatId)}
                >
                  {col + 1}
                </button>
              );
            })}
            <span className="row-label">{String.fromCharCode(65 + row)}</span>
          </div>
        ))}
      </div>
      {restoring && showtimeId && (
        <p className="booking-hint" role="status">
          Recuperando tu selección de butacas…
        </p>
      )}
      <div className="seat-legend">
        <span>
          <i className="legend-seat" /> Libre
        </span>
        <span>
          <i className="legend-seat occupied" /> Ocupado
        </span>
      </div>
      {!showtimeId && (
        <p className="booking-hint">
          Seleccioná una función para ver las butacas disponibles.
        </p>
      )}
      {message && (
        <p className="form-error" role="alert">
          {message}
        </p>
      )}
      {reservation && !confirmed && (
        <div className="checkout-summary">
          <div>
            <strong>
              {selectedSeats.length} butaca
              {selectedSeats.length === 1 ? "" : "s"}
            </strong>
            <span>
              {selectedSeats.join(", ")} · Bloqueo por {expires} min
            </span>
          </div>
          <strong>
            $ {(selectedSeats.length * 5500).toLocaleString("es-AR")}
          </strong>
          <button
            className="button button-primary"
            type="button"
            disabled={confirming || Boolean(pendingSeat) || switching}
            onClick={() => void confirmPurchase()}
          >
            {confirming ? "Confirmando…" : "Confirmar compra"}
          </button>
        </div>
      )}
      {confirmed && (
        <div className="success-notice" role="status">
          <strong>¡Entradas confirmadas!</strong>
          <p>
            Código de compra: <b>{confirmed.purchase_code}</b>
          </p>
          <button
            className="button button-secondary"
            type="button"
            onClick={() => router.push("/tickets")}
          >
            Ver mis entradas
          </button>
        </div>
      )}
    </section>
  );
}
