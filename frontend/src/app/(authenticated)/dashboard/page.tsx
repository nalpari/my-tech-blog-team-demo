"use client";

import { useState } from "react";
import Link from "next/link";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { useArticles } from "@/hooks/use-articles";
import { useDeleteArticle, usePublishArticle } from "@/hooks/use-article-mutation";
import { useAuthStore } from "@/stores/auth-store";
import { Edit, Eye, Loader2, PenSquare, Trash2 } from "lucide-react";

export default function DashboardPage() {
  const user = useAuthStore((s) => s.user);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const { data, isLoading } = useArticles({
    authorId: user?.id,
    status: statusFilter === "all" ? undefined : statusFilter,
  });
  const deleteMutation = useDeleteArticle();
  const publishMutation = usePublishArticle();

  const articles = data?.pages.flatMap((page) => page.content) ?? [];

  return (
    <div className="min-h-screen bg-slate-900">
      <Header />
      <main className="mx-auto max-w-5xl px-4 py-8">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-slate-100">My Articles</h1>
          <Link href="/write">
            <Button className="bg-cyan-600 text-white hover:bg-cyan-700">
              <PenSquare className="mr-2 h-4 w-4" />
              New Article
            </Button>
          </Link>
        </div>

        <Tabs value={statusFilter} onValueChange={setStatusFilter} className="mb-6">
          <TabsList className="bg-slate-800">
            <TabsTrigger
              value="all"
              className="data-[state=active]:bg-slate-700 data-[state=active]:text-cyan-400"
            >
              All
            </TabsTrigger>
            <TabsTrigger
              value="DRAFT"
              className="data-[state=active]:bg-slate-700 data-[state=active]:text-cyan-400"
            >
              Drafts
            </TabsTrigger>
            <TabsTrigger
              value="PUBLISHED"
              className="data-[state=active]:bg-slate-700 data-[state=active]:text-cyan-400"
            >
              Published
            </TabsTrigger>
          </TabsList>
        </Tabs>

        {isLoading && (
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-cyan-500" />
          </div>
        )}

        <div className="space-y-4">
          {articles.map((article) => (
            <Card key={article.id} className="border-slate-700 bg-slate-800">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-slate-100">
                    {article.title}
                  </h2>
                  <Badge
                    variant={
                      article.status === "PUBLISHED" ? "default" : "secondary"
                    }
                    className={
                      article.status === "PUBLISHED"
                        ? "bg-green-500/10 text-green-400"
                        : "bg-yellow-500/10 text-yellow-400"
                    }
                  >
                    {article.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="pb-2">
                {article.summary && (
                  <p className="text-sm text-slate-400 line-clamp-2">
                    {article.summary}
                  </p>
                )}
                <div className="mt-2 flex gap-4 text-xs text-slate-500">
                  <span className="flex items-center gap-1">
                    <Eye className="h-3 w-3" /> {article.viewCount} views
                  </span>
                  <span>{article.category.name}</span>
                  {article.createdAt && (
                    <span>
                      {new Date(article.createdAt).toLocaleDateString()}
                    </span>
                  )}
                </div>
              </CardContent>
              <CardFooter className="gap-2">
                <Link href={`/write/${article.id}`}>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-slate-400 hover:text-slate-200"
                  >
                    <Edit className="mr-1 h-3 w-3" />
                    Edit
                  </Button>
                </Link>
                {article.status === "DRAFT" && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => publishMutation.mutate(article.id)}
                    className="text-cyan-400 hover:text-cyan-300"
                  >
                    Publish
                  </Button>
                )}
                {article.status === "PUBLISHED" && (
                  <Link href={`/articles/${article.slug}`}>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-slate-400 hover:text-slate-200"
                    >
                      View
                    </Button>
                  </Link>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => deleteMutation.mutate(article.id)}
                  className="text-red-400 hover:text-red-300"
                >
                  <Trash2 className="mr-1 h-3 w-3" />
                  Delete
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>

        {articles.length === 0 && !isLoading && (
          <div className="py-12 text-center text-slate-400">
            <p>No articles yet.</p>
            <Link href="/write" className="mt-2 text-cyan-400 hover:text-cyan-300">
              Write your first article
            </Link>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
