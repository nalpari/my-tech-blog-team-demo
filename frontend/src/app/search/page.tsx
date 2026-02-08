"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { ArticleCard } from "@/components/article/article-card";
import { Button } from "@/components/ui/button";
import { useSearchArticles } from "@/hooks/use-articles";
import { Loader2, Search } from "lucide-react";

function SearchResults() {
  const searchParams = useSearchParams();
  const query = searchParams.get("q") || "";
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } =
    useSearchArticles(query);

  const articles = data?.pages.flatMap((page) => page.content) ?? [];

  return (
    <>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-100">
          <Search className="mr-2 inline-block h-6 w-6" />
          Search results for &quot;{query}&quot;
        </h1>
        {data && (
          <p className="mt-1 text-sm text-slate-400">
            {data.pages[0]?.totalElements ?? 0} results found
          </p>
        )}
      </div>

      {isLoading && (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-cyan-500" />
        </div>
      )}

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {articles.map((article) => (
          <ArticleCard key={article.id} article={article} />
        ))}
      </div>

      {articles.length === 0 && !isLoading && (
        <div className="py-12 text-center text-slate-400">
          No articles found for &quot;{query}&quot;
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
    </>
  );
}

export default function SearchPage() {
  return (
    <div className="min-h-screen bg-slate-900">
      <Header />
      <main className="mx-auto max-w-7xl px-4 py-8">
        <Suspense
          fallback={
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-cyan-500" />
            </div>
          }
        >
          <SearchResults />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
