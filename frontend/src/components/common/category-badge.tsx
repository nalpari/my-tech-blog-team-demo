import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import type { CategoryResponse } from "@/types";

interface CategoryBadgeProps {
  category: CategoryResponse;
}

export function CategoryBadge({ category }: CategoryBadgeProps) {
  return (
    <Link href={`/category/${category.slug}`}>
      <Badge
        variant="secondary"
        className="border-cyan-500/30 bg-cyan-500/10 text-cyan-400 hover:bg-cyan-500/20"
      >
        {category.name}
      </Badge>
    </Link>
  );
}
