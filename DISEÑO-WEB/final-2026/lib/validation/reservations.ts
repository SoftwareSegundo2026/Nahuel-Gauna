import { z } from "zod";

export const holdSeatsSchema = z
  .object({
    showtimeId: z.string().min(1).max(80),
    reservationId: z.string().uuid().optional(),
    seatIds: z
      .array(z.string().regex(/^[A-F](0[1-8])$/))
      .min(1)
      .max(6),
  })
  .refine((value) => new Set(value.seatIds).size === value.seatIds.length, {
    message: "No se puede seleccionar dos veces la misma butaca.",
    path: ["seatIds"],
  });
export const releaseHoldSchema = z.object({ reservationId: z.string().uuid() });

export const cancelPurchaseSchema = z.object({
  purchaseCode: z.string().min(8).max(40),
});
export const confirmHoldSchema = z.object({ reservationId: z.string().uuid() });
export const showtimeQuerySchema = z
  .object({
    movieId: z.coerce.number().int().positive().optional(),
    showtimeId: z.string().min(1).max(80).optional(),
  })
  .refine(
    (value) => Boolean(value.movieId) !== Boolean(value.showtimeId),
    "Indicá película o función.",
  );
