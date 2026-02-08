import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { ArticleContent } from "@/components/article/article-content";
import { TableOfContents } from "@/components/article/table-of-contents";
import { ShareButtons } from "@/components/article/share-buttons";
import { CategoryBadge } from "@/components/common/category-badge";
import { Clock, Eye } from "lucide-react";
import type { ArticleResponse } from "@/types";
import { getServerApiUrl } from "@/lib/server-api";

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
}

async function getArticle(slug: string): Promise<ArticleResponse> {
  const res = await fetch(
    `${getServerApiUrl()}/articles/${slug}`,
    { next: { revalidate: 60 } }
  );
  if (!res.ok) throw new Error("Article not found");
  return res.json();
}

export async function generateMetadata({ params }: ArticlePageProps) {
  const { slug } = await params;
  try {
    const article = await getArticle(slug);
    const title = article.title;
    const description = article.summary || article.title;
    return {
      title,
      description,
      openGraph: {
        title,
        description,
        type: "article",
        publishedTime: article.publishedAt || undefined,
        authors: [article.author.name],
        tags: article.tags.map((t) => t.name),
        ...(article.coverImageUrl && {
          images: [{ url: article.coverImageUrl, width: 1200, height: 630 }],
        }),
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
        ...(article.coverImageUrl && { images: [article.coverImageUrl] }),
      },
    };
  } catch {
    return { title: "Article not found" };
  }
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const article = await getArticle(slug);

  const formattedDate = article.publishedAt
    ? new Date(article.publishedAt).toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : null;

  return (
    <div className="min-h-screen bg-slate-900">
      <Header />
      <main className="mx-auto max-w-7xl px-4 py-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-4">
          <article className="lg:col-span-3">
            <header className="mb-8">
              <div className="mb-4 flex items-center gap-3">
                <CategoryBadge category={article.category} />
                <span className="flex items-center gap-1 text-sm text-slate-400">
                  <Clock className="h-4 w-4" />
                  {article.readTimeMinutes} min read
                </span>
                <span className="flex items-center gap-1 text-sm text-slate-400">
                  <Eye className="h-4 w-4" />
                  {article.viewCount} views
                </span>
              </div>

              <h1 className="mb-4 text-4xl font-bold text-slate-100">
                {article.title}
              </h1>

              {article.summary && (
                <p className="mb-6 text-lg text-slate-400">
                  {article.summary}
                </p>
              )}

              <div className="flex items-center gap-3">
                <div>
                  <p className="font-medium text-slate-200">
                    {article.author.name}
                  </p>
                  {formattedDate && (
                    <p className="text-sm text-slate-400">{formattedDate}</p>
                  )}
                </div>
              </div>
            </header>

            {article.coverImageUrl && (
              <div className="mb-8 overflow-hidden rounded-lg">
                <img
                  src={article.coverImageUrl}
                  alt={article.title}
                  className="h-auto w-full"
                />
              </div>
            )}

            <ArticleContent content={article.content} />

            <div className="mt-8 border-t border-slate-700 pt-6">
              <div className="flex flex-wrap gap-2">
                {article.tags.map((tag) => (
                  <span
                    key={tag.id}
                    className="rounded-full border border-slate-700 px-3 py-1 text-sm text-slate-400"
                  >
                    {tag.name}
                  </span>
                ))}
              </div>
              <ShareButtons title={article.title} slug={article.slug} />
            </div>
          </article>

          <aside className="hidden lg:block">
            <div className="sticky top-20">
              <TableOfContents content={article.content} />
            </div>
          </aside>
        </div>
      </main>
      <Footer />
    </div>
  );
}
