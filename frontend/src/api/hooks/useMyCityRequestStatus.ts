import { useQuery, type Query } from "@tanstack/react-query";
import { api } from "../axios";

export type MyCityRequestStatus = {
  status: "none" | "pending" | "approved" | "rejected";
  requestId?: number;
  requestedCityName?: string;
  createdCityId?: number;
  createdAt?: string;
};

export function useMyCityRequestStatus(options?: {
  enabled?: boolean;
  refetchInterval?:
    | number
    | false
    | ((query: Query<MyCityRequestStatus>) => number | false | undefined);
}) {
  return useQuery({
    queryKey: ["myCityRequestStatus"],
    queryFn: async () => {
      const { data } = await api.get<MyCityRequestStatus>("/api/cities/my-request-status");
      return data;
    },
    enabled: options?.enabled ?? true,
    refetchInterval: options?.refetchInterval ?? false,
  });
}
