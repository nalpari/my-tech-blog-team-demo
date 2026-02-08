"use client";

import Link from "next/link";
import { TrendingUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import type { TagResponse } from "@/types";

export function TrendingTopics() {
  const { data: tags } = useQuery<TagResponse[]>({
    queryKey: ["tags", "trending"],
    queryFn: async () => {
      const res = await api.get("/tags/trending");
      return res.data;
    },
  });

  return (
    <Card className="border-slate-700 bg-slate-800">
      <CardHeader className="pb-2">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-cyan-500" />
          <h3 className="font-semibold text-slate-100">Trending Topics</h3>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap gap-2">
          {tags?.map((tag) => (
            <Link key={tag.id} href={`/search?q=${tag.name}`}>
              <Badge
                variant="outline"
                className="border-slate-600 text-slate-300 hover:border-cyan-500 hover:text-cyan-400"
              >
                {tag.name}
              </Badge>
            </Link>
          ))}
          {!tags && (
            <>
              <Badge variant="outline" className="border-slate-600 text-slate-300">
                Kotlin
              </Badge>
              <Badge variant="outline" className="border-slate-600 text-slate-300">
                Spring Boot
              </Badge>
              <Badge variant="outline" className="border-slate-600 text-slate-300">
                React
              </Badge>
              <Badge variant="outline" className="border-slate-600 text-slate-300">
                Next.js
              </Badge>
              <Badge variant="outline" className="border-slate-600 text-slate-300">
                TypeScript
              </Badge>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
