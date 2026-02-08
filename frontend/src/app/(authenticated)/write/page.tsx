"use client";

import { Header } from "@/components/layout/header";
import { ArticleEditor } from "@/components/editor/article-editor";

export default function WritePage() {
  return (
    <div className="min-h-screen bg-slate-900">
      <Header />
      <main className="mx-auto max-w-7xl px-4 py-8">
        <h1 className="mb-6 text-2xl font-bold text-slate-100">
          Write a new article
        </h1>
        <ArticleEditor />
      </main>
    </div>
  );
}
