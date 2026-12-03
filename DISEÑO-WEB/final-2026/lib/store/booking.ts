"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

type BookingState = {
  movieId: number | null;
  showtimeId: string | null;
  selectedSeats: string[];
  setMovie: (movieId: number) => void;
  setShowtime: (showtimeId: string) => void;
  toggleSeat: (seatId: string) => void;
  setSelectedSeats: (seatIds: string[]) => void;
  clear: () => void;
};

export const useBookingStore = create<BookingState>()(
  persist(
    (set) => ({
      movieId: null,
      showtimeId: null,
      selectedSeats: [],
      setMovie: (movieId) =>
        set((state) =>
          state.movieId === movieId
            ? state
            : { movieId, showtimeId: null, selectedSeats: [] },
        ),
      setShowtime: (showtimeId) => set({ showtimeId, selectedSeats: [] }),
      toggleSeat: (seatId) =>
        set((state) => ({
          selectedSeats: state.selectedSeats.includes(seatId)
            ? state.selectedSeats.filter((seat) => seat !== seatId)
            : state.selectedSeats.length < 6
              ? [...state.selectedSeats, seatId]
              : state.selectedSeats,
        })),
      setSelectedSeats: (seatIds) => set({ selectedSeats: seatIds }),
      clear: () => set({ showtimeId: null, selectedSeats: [] }),
    }),
    {
      name: "cineclub-booking",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        movieId: state.movieId,
        showtimeId: state.showtimeId,
      }),
    },
  ),
);
