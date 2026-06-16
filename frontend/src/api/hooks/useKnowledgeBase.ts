import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../axios";

export type CategoryOption = { id: number; name: string };

export type KbSuggestion = {
  id: number;
  title: string;
  category?: { name: string };
};

export type KbDraftRow = {
  id: number;
  title: string;
  content: string;
  attachmentsUrl?: string | null;
  createdAt: string;
  isPublished: boolean;
  category: { id: number; name: string };
  author: { id: string; fullName: string; email: string };
};

export type KbDraftPayload = {
  title: string;
  content: string;
  categoryId: number;
  attachmentsUrl?: string | null;
};

export type KbPublishedArticle = {
  id: number;
  title: string;
  content: string;
  createdAt: string;
  category?: { id: number; name: string };
  author?: { id: string; fullName: string };
};

export type KbOverview = {
  articles: KbPublishedArticle[];
  categories: { id: number; name: string; articleCount: number }[];
  stats: { articleCount: number; categoryCount: number };
};

export function useKbOverview(categoryId?: number | null) {
  return useQuery({
    queryKey: ["kbOverview", categoryId ?? "all"],
    queryFn: async () => {
      const { data } = await api.get<KbOverview>("/api/knowledge-base/overview", {
        params: categoryId ? { categoryId } : undefined,
      });
      return data;
    },
    staleTime: 60_000,
  });
}

export function useKbSearch(query: string) {
  return useQuery({
    queryKey: ["kbSearch", query],
    queryFn: async () => {
      const { data } = await api.get("/api/knowledge-base/search", { params: { q: query } });
      return data;
    },
    enabled: query.trim().length > 0,
  });
}

export function useKbSuggestions(query: string, enabled = true) {
  const trimmed = query.trim();
  return useQuery({
    queryKey: ["kbSuggestions", trimmed],
    queryFn: async () => {
      const { data } = await api.get<KbSuggestion[]>("/api/knowledge-base/suggestions", {
        params: { q: trimmed },
      });
      return data;
    },
    enabled: enabled && trimmed.length > 0,
    staleTime: 30_000,
  });
}

export function useKbCategories() {
  return useQuery({
    queryKey: ["kbCategories"],
    queryFn: async () => {
      const { data } = await api.get<CategoryOption[]>("/api/knowledge-base/categories");
      return data;
    },
  });
}

export function useAdminKbDrafts() {
  return useQuery({
    queryKey: ["kbDraftsAdmin"],
    queryFn: async () => {
      const { data } = await api.get<KbDraftRow[]>("/api/knowledge-base/drafts");
      return data;
    },
  });
}

export function usePublishKbArticle() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (articleId: number) => {
      const { data } = await api.patch(`/api/knowledge-base/articles/${articleId}/publish`);
      return data;
    },
    onSuccess: () => void qc.invalidateQueries({ queryKey: ["kbDraftsAdmin"] }),
  });
}

export function useUpdateKbDraft() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ articleId, payload }: { articleId: number; payload: KbDraftPayload }) => {
      const { data } = await api.patch(`/api/knowledge-base/articles/${articleId}`, payload);
      return data;
    },
    onSuccess: () => void qc.invalidateQueries({ queryKey: ["kbDraftsAdmin"] }),
  });
}

export function useDeleteKbDraft() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (articleId: number) => {
      await api.delete(`/api/knowledge-base/articles/${articleId}`);
    },
    onSuccess: () => void qc.invalidateQueries({ queryKey: ["kbDraftsAdmin"] }),
  });
}

export function useCreateKbDraft() {
  return useMutation({
    mutationFn: async (payload: {
      title: string;
      content: string;
      categoryId: number;
      attachmentsUrl?: string | null;
    }) => {
      const { data } = await api.post("/api/knowledge-base/articles", payload);
      return data;
    },
  });
}
