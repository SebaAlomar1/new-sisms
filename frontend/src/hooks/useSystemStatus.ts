import { useQuery } from "@tanstack/react-query";

export type SystemStatus = "operational" | "maintenance";

async function fetchSystemStatus(): Promise<SystemStatus> {
  try {
    const res = await fetch("/health", { cache: "no-store" });
    const body = (await res.json()) as { status?: string };
    if (res.ok && body.status === "ok") return "operational";
    return "maintenance";
  } catch {
    return "maintenance";
  }
}

export function useSystemStatus() {
  return useQuery({
    queryKey: ["systemStatus"],
    queryFn: fetchSystemStatus,
    refetchInterval: 60_000,
    staleTime: 30_000,
    retry: 1,
  });
}
