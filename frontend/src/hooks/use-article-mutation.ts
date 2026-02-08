"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import type { ArticleRequest, ArticleResponse } from "@/types";

export function useCreateArticle() {
  const queryClient = useQueryClient();
  return useMutation<ArticleResponse, Error, ArticleRequest>({
    mutationFn: async (data) => {
      const res = await api.post("/articles", data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["articles"] });
    },
  });
}

export function useUpdateArticle(id: number) {
  const queryClient = useQueryClient();
  return useMutation<ArticleResponse, Error, ArticleRequest>({
    mutationFn: async (data) => {
      const res = await api.put(`/articles/${id}`, data);
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["articles"] });
      queryClient.invalidateQueries({ queryKey: ["article", data.slug] });
    },
  });
}

export function usePublishArticle() {
  const queryClient = useQueryClient();
  return useMutation<ArticleResponse, Error, number>({
    mutationFn: async (id) => {
      const res = await api.put(`/articles/${id}/publish`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["articles"] });
    },
  });
}

export function useDeleteArticle() {
  const queryClient = useQueryClient();
  return useMutation<void, Error, number>({
    mutationFn: async (id) => {
      await api.delete(`/articles/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["articles"] });
    },
  });
}
