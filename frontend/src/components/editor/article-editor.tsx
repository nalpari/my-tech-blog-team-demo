"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  useCreateArticle,
  useUpdateArticle,
  usePublishArticle,
} from "@/hooks/use-article-mutation";
import { Toolbar } from "./toolbar";
import { CoverImageUpload } from "./cover-image-upload";
import { ArticleSidebar } from "./article-sidebar";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import api from "@/lib/api";
import type { ArticleResponse, CategoryResponse } from "@/types";

interface ArticleEditorProps {
  articleId?: number;
}

export function ArticleEditor({ articleId }: ArticleEditorProps) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [summary, setSummary] = useState("");
  const [coverImageUrl, setCoverImageUrl] = useState("");
  const [categoryId, setCategoryId] = useState<number>(0);
  const [tags, setTags] = useState<string[]>([]);

  const { data: categories } = useQuery<CategoryResponse[]>({
    queryKey: ["categories"],
    queryFn: async () => {
      const res = await api.get("/categories");
      return res.data;
    },
  });

  const { data: existingArticle } = useQuery<ArticleResponse>({
    queryKey: ["article-edit", articleId],
    queryFn: async () => {
      const res = await api.get(`/articles/${articleId}`);
      return res.data;
    },
    enabled: !!articleId,
  });

  useEffect(() => {
    if (existingArticle) {
      setTitle(existingArticle.title);
      setContent(existingArticle.content);
      setSummary(existingArticle.summary || "");
      setCoverImageUrl(existingArticle.coverImageUrl || "");
      setCategoryId(existingArticle.category.id);
      setTags(existingArticle.tags.map((t) => t.name));
    }
  }, [existingArticle]);

  const createMutation = useCreateArticle();
  const updateMutation = useUpdateArticle(articleId || 0);
  const publishMutation = usePublishArticle();

  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;
  const readTime = Math.max(1, Math.round(wordCount / 200));

  const handleSave = async (publish: boolean) => {
    const data = {
      title,
      content,
      summary: summary || undefined,
      coverImageUrl: coverImageUrl || undefined,
      categoryId,
      tags,
    };

    if (articleId) {
      const article = await updateMutation.mutateAsync(data);
      if (publish) {
        await publishMutation.mutateAsync(article.id);
      }
      router.push(`/articles/${article.slug}`);
    } else {
      const article = await createMutation.mutateAsync(data);
      if (publish) {
        await publishMutation.mutateAsync(article.id);
      }
      router.push(`/articles/${article.slug}`);
    }
  };

  const insertMarkdown = (syntax: string) => {
    setContent((prev) => prev + syntax);
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="space-y-4 lg:col-span-2">
        <Input
          placeholder="Article title..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="border-slate-700 bg-slate-800 text-xl font-bold text-slate-100 placeholder:text-slate-500"
        />

        <CoverImageUpload
          coverImageUrl={coverImageUrl}
          onUpload={setCoverImageUrl}
        />

        <Input
          placeholder="Brief summary (optional)"
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          className="border-slate-700 bg-slate-800 text-slate-100 placeholder:text-slate-500"
        />

        <Toolbar onInsert={insertMarkdown} />

        <Textarea
          placeholder="Write your article in Markdown..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="min-h-[500px] border-slate-700 bg-slate-800 font-mono text-sm text-slate-100 placeholder:text-slate-500"
        />

        <div className="flex items-center gap-4 text-sm text-slate-400">
          <span>{wordCount} words</span>
          <span>{content.length} characters</span>
          <span>~{readTime} min read</span>
        </div>
      </div>

      <ArticleSidebar
        categories={categories || []}
        categoryId={categoryId}
        onCategoryChange={setCategoryId}
        tags={tags}
        onTagsChange={setTags}
        onSaveDraft={() => handleSave(false)}
        onPublish={() => handleSave(true)}
        isSaving={createMutation.isPending || updateMutation.isPending}
      />
    </div>
  );
}
