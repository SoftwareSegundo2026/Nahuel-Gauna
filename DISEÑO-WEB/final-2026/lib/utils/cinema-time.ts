export const CINEMA_TIME_ZONE = "America/Argentina/Buenos_Aires";

export function cinemaDateKey(date: Date): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: CINEMA_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const values = Object.fromEntries(
    parts.map(({ type, value }) => [type, value]),
  );
  return `${values.year}-${values.month}-${values.day}`;
}

export function formatCinemaTime(date: Date): string {
  return new Intl.DateTimeFormat("es-AR", {
    timeZone: CINEMA_TIME_ZONE,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(date);
}

export type LocalDateTime = {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
};

function zonedParts(date: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const values = Object.fromEntries(
    parts.map(({ type, value }) => [type, Number(value)]),
  );
  return {
    year: values.year,
    month: values.month,
    day: values.day,
    hour: values.hour,
    minute: values.minute,
    second: values.second,
  };
}

function localDateTimeToUtc(value: LocalDateTime, timeZone: string): Date {
  const targetAsUtc = Date.UTC(
    value.year,
    value.month - 1,
    value.day,
    value.hour,
    value.minute,
  );
  let candidate = targetAsUtc;

  // Re-evaluate the timezone offset so the result does not depend on the host TZ.
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const actual = zonedParts(new Date(candidate), timeZone);
    const actualAsUtc = Date.UTC(
      actual.year,
      actual.month - 1,
      actual.day,
      actual.hour,
      actual.minute,
      actual.second,
    );
    const difference = targetAsUtc - actualAsUtc;
    if (difference === 0) break;
    candidate += difference;
  }
  return new Date(candidate);
}

function addCalendarDays(
  date: Pick<LocalDateTime, "year" | "month" | "day">,
  days: number,
) {
  const next = new Date(Date.UTC(date.year, date.month - 1, date.day + days));
  return {
    year: next.getUTCFullYear(),
    month: next.getUTCMonth() + 1,
    day: next.getUTCDate(),
  };
}

export function generateShowtimeStarts(
  now: Date,
  hours: number[] = [18, 20, 22],
  timeZone = CINEMA_TIME_ZONE,
): Date[] {
  const today = zonedParts(now, timeZone);
  return hours.map((hour) => {
    let date = { year: today.year, month: today.month, day: today.day };
    let start = localDateTimeToUtc({ ...date, hour, minute: 30 }, timeZone);
    if (start.getTime() <= now.getTime()) {
      date = addCalendarDays(date, 1);
      start = localDateTimeToUtc({ ...date, hour, minute: 30 }, timeZone);
    }
    return start;
  });
}
