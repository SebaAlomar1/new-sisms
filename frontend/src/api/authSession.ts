import { api } from "./axios";
import { clearSession } from "../store/authSlice";
import { clearSelectedCity } from "../store/citySlice";
import type { AppDispatch } from "../store/store";

export async function signOut(dispatch: AppDispatch): Promise<void> {
  try {
    await api.post("/api/auth/logout");
  } catch {
    /* ignore */
  }
  dispatch(clearSession());
  dispatch(clearSelectedCity());
}
