import { describe, expect, it } from "vitest";
import {
  CINEMA_TIME_ZONE,
  cinemaDateKey,
  formatCinemaTime,
  generateShowtimeStarts,
} from "@/lib/utils/cinema-time";

describe("horarios locales del cine", () => {
  it("genera las funciones en Buenos Aires aunque el reloj esté en UTC", () => {
    const starts = generateShowtimeStarts(new Date("2030-06-01T12:00:00.000Z"));
    expect(starts.map((date) => date.toISOString())).toEqual([
      "2030-06-01T21:30:00.000Z",
      "2030-06-01T23:30:00.000Z",
      "2030-06-02T01:30:00.000Z",
    ]);
    expect(CINEMA_TIME_ZONE).toBe("America/Argentina/Buenos_Aires");
  });

  it("mueve cada horario ya pasado al día local siguiente", () => {
    const starts = generateShowtimeStarts(new Date("2030-06-01T22:00:00.000Z"));
    expect(starts.map((date) => date.toISOString())).toEqual([
      "2030-06-02T21:30:00.000Z",
      "2030-06-01T23:30:00.000Z",
      "2030-06-02T01:30:00.000Z",
    ]);
  });

  it("compara contra el instante exacto y no repite una función que ya empezó", () => {
    const starts = generateShowtimeStarts(new Date("2030-06-01T21:30:00.000Z"));
    expect(starts[0].toISOString()).toBe("2030-06-02T21:30:00.000Z");
  });

  it("formatea la fecha y hora según el día local de Buenos Aires", () => {
    const showtime = new Date("2030-06-02T01:30:00.000Z");
    expect(cinemaDateKey(showtime)).toBe("2030-06-01");
    expect(formatCinemaTime(showtime)).toBe("22:30");
  });
});
