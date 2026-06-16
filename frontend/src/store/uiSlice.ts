import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { ThemeMode } from "../theme/theme";
import { readStoredTheme } from "../theme/theme";

const SIDEBAR_COLLAPSED_KEY = "sisms.sidebarCollapsed";

function readSidebarCollapsed(): boolean {
  try {
    const stored = localStorage.getItem(SIDEBAR_COLLAPSED_KEY);
    if (stored === null) return true;
    return stored === "1";
  } catch {
    return true;
  }
}

function persistSidebarCollapsed(value: boolean) {
  try {
    localStorage.setItem(SIDEBAR_COLLAPSED_KEY, value ? "1" : "0");
  } catch {
    /* ignore */
  }
}

interface UiState {
  sidebarOpen: boolean;
  sidebarCollapsed: boolean;
  theme: ThemeMode;
}

const initialState: UiState = {
  sidebarOpen: typeof window !== "undefined" ? window.innerWidth >= 768 : true,
  sidebarCollapsed: readSidebarCollapsed(),
  theme: readStoredTheme(),
};

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    toggleSidebar(state) {
      state.sidebarOpen = !state.sidebarOpen;
    },
    setSidebarOpen(state, action: PayloadAction<boolean>) {
      state.sidebarOpen = action.payload;
    },
    toggleSidebarCollapsed(state) {
      state.sidebarCollapsed = !state.sidebarCollapsed;
      persistSidebarCollapsed(state.sidebarCollapsed);
    },
    setSidebarCollapsed(state, action: PayloadAction<boolean>) {
      state.sidebarCollapsed = action.payload;
      persistSidebarCollapsed(action.payload);
    },
    setTheme(state, action: PayloadAction<ThemeMode>) {
      state.theme = action.payload;
    },
    toggleTheme(state) {
      state.theme = state.theme === "dark" ? "light" : "dark";
    },
  },
});

export const {
  toggleSidebar,
  setSidebarOpen,
  toggleSidebarCollapsed,
  setSidebarCollapsed,
  setTheme,
  toggleTheme,
} = uiSlice.actions;
export const uiReducer = uiSlice.reducer;
