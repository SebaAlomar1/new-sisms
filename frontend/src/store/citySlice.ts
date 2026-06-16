import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

const CITY_STORAGE_KEY = "sisms_city_id";

function readStoredCityId(): number | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(CITY_STORAGE_KEY);
  if (!raw) return null;
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? n : null;
}

interface CityState {
  selectedCityId: number | null;
}

const initialState: CityState = {
  selectedCityId: readStoredCityId(),
};

const citySlice = createSlice({
  name: "city",
  initialState,
  reducers: {
    setSelectedCity(state, action: PayloadAction<number>) {
      state.selectedCityId = action.payload;
      if (typeof window !== "undefined") {
        localStorage.setItem(CITY_STORAGE_KEY, String(action.payload));
      }
    },
    clearSelectedCity(state) {
      state.selectedCityId = null;
      if (typeof window !== "undefined") {
        localStorage.removeItem(CITY_STORAGE_KEY);
      }
    },
  },
});

export const { setSelectedCity, clearSelectedCity } = citySlice.actions;
export const cityReducer = citySlice.reducer;
