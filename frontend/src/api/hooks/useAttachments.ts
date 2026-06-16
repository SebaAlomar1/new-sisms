import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../axios";

export type IncidentAttachment = {
  id: number;
  incidentId: number;
  filePath: string;
  fileType: string;
  uploadedAt: string;
};

export function useIncidentAttachments(incidentId: number, enabled = true) {
  return useQuery({
    queryKey: ["incidentAttachments", incidentId],
    enabled: enabled && Number.isFinite(incidentId),
    queryFn: async () => {
      const { data } = await api.get<IncidentAttachment[]>(`/api/incidents/${incidentId}/attachments`);
      return data;
    },
  });
}

export async function uploadIncidentAttachment(incidentId: number, file: File) {
  const form = new FormData();
  form.append("file", file);
  const { data } = await api.post<IncidentAttachment>(
    `/api/incidents/${incidentId}/attachments`,
    form
  );
  return data;
}

export function useUploadIncidentAttachment(incidentId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (file: File) => uploadIncidentAttachment(incidentId, file),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["incidentAttachments", incidentId] });
      void qc.invalidateQueries({ queryKey: ["incident", incidentId] });
    },
  });
}
