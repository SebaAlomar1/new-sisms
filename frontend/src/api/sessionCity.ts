import { api } from "./axios";

/** Persist login city to the user profile for session restore after refresh. */
export async function persistSessionCityToProfile(cityId: number): Promise<void> {
  await api.patch("/api/users/me/city", { cityId });
}

export type UserProfile = {
  id: string;
  email: string;
  role: string;
  cityId?: number | null;
};

export async function fetchUserProfile(): Promise<UserProfile> {
  const { data } = await api.get<UserProfile>("/api/users/me");
  return data;
}
