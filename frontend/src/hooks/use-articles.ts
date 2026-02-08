"use client";

import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import type { ArticleListResponse, ArticleResponse } from "@/types";

interface ArticleParams {
  sort?: string;
  category?: string;
  authorId?: number;
  status?: string;
}

async function fetchArticles(
  params: ArticleParams & { page: number }
): Promise<ArticleListResponse> {
  const searchParams = new URLSearchParams();
  searchParams.set("page", String(params.page));
  searchParams.set("size", "10");
  if (params.sort) searchParams.set("sort", params.sort);

  let url = "/articles";
  if (params.category) {
    url = `/articles/category/${params.category}`;
  } else if (params.authorId) {
    url = `/articles/author/${params.authorId}`;
    if (params.status) searchParams.set("status", params.status);
  }

  const res = await api.get(`${url}?${searchParams.toString()}`);
  return res.data;
}

export function useArticles(params: ArticleParams = {}) {
  return useInfiniteQuery({
    queryKey: ["articles", params],
    queryFn: ({ pageParam = 0 }) =>
      fetchArticles({ ...params, page: pageParam }),
    getNextPageParam: (lastPage) =>
      lastPage.hasNext ? lastPage.page + 1 : undefined,
    initialPageParam: 0,
  });
}

export function useArticle(slug: string) {
  return useQuery<ArticleResponse>({
    queryKey: ["article", slug],
    queryFn: async () => {
      const res = await api.get(`/articles/${slug}`);
      return res.data;
    },
    enabled: !!slug,
  });
}

export function useSearchArticles(query: string) {
  return useInfiniteQuery({
    queryKey: ["articles", "search", query],
    queryFn: async ({ pageParam = 0 }) => {
      const res = await api.get(
        `/articles/search?q=${encodeURIComponent(query)}&page=${pageParam}&size=10`
      );
      return res.data as ArticleListResponse;
    },
    getNextPageParam: (lastPage: ArticleListResponse) =>
      lastPage.hasNext ? lastPage.page + 1 : undefined,
    initialPageParam: 0,
    enabled: !!query,
  });
}
