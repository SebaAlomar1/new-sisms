import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { AuthUser } from "../types/auth";

export type AuthSessionStatus = "unknown" | "authenticated" | "unauthenticated";

interface AuthState {
  user: AuthUser | null;
  status: AuthSessionStatus;
}

const initialState: AuthState = {
  user: null,
  status: "unknown",
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setCredentials(state, action: PayloadAction<{ user: AuthUser }>) {
      state.user = action.payload.user;
      state.status = "authenticated";
    },
    clearSession(state) {
      state.user = null;
      state.status = "unauthenticated";
    },
  },
});

export const { setCredentials, clearSession } = authSlice.actions;
export const logout = clearSession;
export const authReducer = authSlice.reducer;
