"use client";

import { use } from "react";
import { Header } from "@/components/layout/header";
import { ArticleEditor } from "@/components/editor/article-editor";

interface EditArticlePageProps {
  params: Promise<{ id: string }>;
}

export default function EditArticlePage({ params }: EditArticlePageProps) {
  const { id } = use(params);

  return (
    <div className="min-h-screen bg-slate-900">
      <Header />
      <main className="mx-auto max-w-7xl px-4 py-8">
        <h1 className="mb-6 text-2xl font-bold text-slate-100">
          Edit article
        </h1>
        <ArticleEditor articleId={Number(id)} />
      </main>
    </div>
  );
}
