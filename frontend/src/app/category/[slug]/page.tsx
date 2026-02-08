"use client";

import { use } from "react";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Sidebar } from "@/components/layout/sidebar";
import { ArticleCard } from "@/components/article/article-card";
import { Button } from "@/components/ui/button";
import { useArticles } from "@/hooks/use-articles";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import type { CategoryResponse } from "@/types";
import { Loader2 } from "lucide-react";

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

export default function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = use(params);

  const { data: category } = useQuery<CategoryResponse>({
    queryKey: ["category", slug],
    queryFn: async () => {
      const res = await api.get(`/categories/${slug}`);
      return res.data;
    },
  });

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } =
    useArticles({ category: slug });

  const articles = data?.pages.flatMap((page) => page.content) ?? [];

  return (
    <div className="min-h-screen bg-slate-900">
      <Header />
      <main className="mx-auto max-w-7xl px-4 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-100">
            {category?.name || slug}
          </h1>
          {category?.description && (
            <p className="mt-1 text-slate-400">{category.description}</p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            {isLoading && (
              <div className="flex justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-cyan-500" />
              </div>
            )}

            <div className="grid gap-6 sm:grid-cols-2">
              {articles.map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>

            {articles.length === 0 && !isLoading && (
              <div className="py-12 text-center text-slate-400">
                No articles in this category yet.
              </div>
            )}

            {hasNextPage && (
              <div className="mt-8 flex justify-center">
                <Button
                  variant="outline"
                  onClick={() => fetchNextPage()}
                  disabled={isFetchingNextPage}
                  className="border-slate-700 text-slate-300"
                >
                  {isFetchingNextPage ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : null}
                  Load more
                </Button>
              </div>
            )}
          </div>

          <div className="hidden lg:block">
            <Sidebar />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
