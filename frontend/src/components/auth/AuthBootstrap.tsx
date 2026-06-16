import { useEffect } from "react";
import axios from "axios";
import { api } from "../../api/axios";
import { signOut } from "../../api/authSession";
import { useAppDispatch, useAppSelector } from "../../hooks/useAppSelector";
import { clearSession, setCredentials } from "../../store/authSlice";
import type { AuthUser } from "../../types/auth";

type ProfileResponse = {
  id: string;
  email: string;
  role: AuthUser["role"];
};

export function AuthBootstrap() {
  const dispatch = useAppDispatch();
  const status = useAppSelector((s) => s.auth.status);

  useEffect(() => {
    try {
      localStorage.removeItem("sisms_token");
      localStorage.removeItem("sisms_user");
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    if (status !== "unknown") return;

    let cancelled = false;

    void api
      .get<ProfileResponse>("/api/users/me")
      .then(({ data }) => {
        if (cancelled) return;
        dispatch(setCredentials({ user: { id: data.id, email: data.email, role: data.role } }));
      })
      .catch(() => {
        if (cancelled) return;
        dispatch(clearSession());
      });

    return () => {
      cancelled = true;
    };
  }, [status, dispatch]);

  useEffect(() => {
    const id = api.interceptors.response.use(
      (res) => res,
      (err) => {
        if (axios.isAxiosError(err) && err.response?.status === 401) {
          void signOut(dispatch);
        }
        return Promise.reject(err);
      }
    );
    return () => api.interceptors.response.eject(id);
  }, [dispatch]);

  return null;
}
