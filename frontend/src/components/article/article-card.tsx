import Link from "next/link";
import { Clock, Eye } from "lucide-react";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { CategoryBadge } from "@/components/common/category-badge";
import type { ArticleResponse } from "@/types";

interface ArticleCardProps {
  article: ArticleResponse;
}

export function ArticleCard({ article }: ArticleCardProps) {
  const formattedDate = article.publishedAt
    ? new Date(article.publishedAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : null;

  return (
    <Card className="border-slate-700 bg-slate-800 transition-colors hover:border-slate-600">
      <Link href={`/articles/${article.slug}`}>
        {article.coverImageUrl && (
          <div className="relative h-48 w-full overflow-hidden rounded-t-lg">
            <img
              src={article.coverImageUrl}
              alt={article.title}
              className="h-full w-full object-cover"
            />
          </div>
        )}
        <CardHeader className="pb-2">
          <div className="flex items-center gap-2">
            <CategoryBadge category={article.category} />
            <span className="flex items-center gap-1 text-xs text-slate-400">
              <Clock className="h-3 w-3" />
              {article.readTimeMinutes} min read
            </span>
          </div>
          <h2 className="mt-2 text-lg font-semibold text-slate-100 line-clamp-2">
            {article.title}
          </h2>
        </CardHeader>
        <CardContent className="pb-2">
          {article.summary && (
            <p className="text-sm text-slate-400 line-clamp-2">
              {article.summary}
            </p>
          )}
        </CardContent>
        <CardFooter className="flex items-center justify-between text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span className="font-medium text-slate-300">
              {article.author.name}
            </span>
            {formattedDate && <span>&middot; {formattedDate}</span>}
          </div>
          <span className="flex items-center gap-1">
            <Eye className="h-3 w-3" />
            {article.viewCount}
          </span>
        </CardFooter>
      </Link>
    </Card>
  );
}
