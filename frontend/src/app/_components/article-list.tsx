"use client";

import { useState } from "react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { ArticleCard } from "@/components/article/article-card";
import { useArticles } from "@/hooks/use-articles";
import { Loader2 } from "lucide-react";

export function ArticleList() {
  const [sort, setSort] = useState("latest");
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
  } = useArticles({ sort });

  const articles = data?.pages.flatMap((page) => page.content) ?? [];

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-100">Articles</h1>
        <Tabs value={sort} onValueChange={setSort}>
          <TabsList className="bg-slate-800">
            <TabsTrigger
              value="latest"
              className="data-[state=active]:bg-slate-700 data-[state=active]:text-cyan-400"
            >
              Latest
            </TabsTrigger>
            <TabsTrigger
              value="popular"
              className="data-[state=active]:bg-slate-700 data-[state=active]:text-cyan-400"
            >
              Popular
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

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
          No articles yet. Be the first to write one!
        </div>
      )}

      {hasNextPage && (
        <div className="mt-8 flex justify-center">
          <Button
            variant="outline"
            onClick={() => fetchNextPage()}
            disabled={isFetchingNextPage}
            className="border-slate-700 text-slate-300 hover:border-cyan-500 hover:text-cyan-400"
          >
            {isFetchingNextPage ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Loading...
              </>
            ) : (
              "Load more articles"
            )}
          </Button>
        </div>
      )}
    </div>
  );
}
