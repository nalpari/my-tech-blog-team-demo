"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Save, Send, X } from "lucide-react";
import type { CategoryResponse } from "@/types";

interface ArticleSidebarProps {
  categories: CategoryResponse[];
  categoryId: number;
  onCategoryChange: (id: number) => void;
  tags: string[];
  onTagsChange: (tags: string[]) => void;
  onSaveDraft: () => void;
  onPublish: () => void;
  isSaving: boolean;
}

export function ArticleSidebar({
  categories,
  categoryId,
  onCategoryChange,
  tags,
  onTagsChange,
  onSaveDraft,
  onPublish,
  isSaving,
}: ArticleSidebarProps) {
  const [tagInput, setTagInput] = useState("");

  const addTag = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && tagInput.trim()) {
      e.preventDefault();
      if (!tags.includes(tagInput.trim())) {
        onTagsChange([...tags, tagInput.trim()]);
      }
      setTagInput("");
    }
  };

  const removeTag = (tag: string) => {
    onTagsChange(tags.filter((t) => t !== tag));
  };

  return (
    <div className="space-y-4">
      <Card className="border-slate-700 bg-slate-800">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm text-slate-300">Category</CardTitle>
        </CardHeader>
        <CardContent>
          <Select
            value={categoryId ? String(categoryId) : undefined}
            onValueChange={(val) => onCategoryChange(Number(val))}
          >
            <SelectTrigger className="border-slate-700 bg-slate-900 text-slate-100">
              <SelectValue placeholder="Select category" />
            </SelectTrigger>
            <SelectContent className="border-slate-700 bg-slate-800">
              {categories.map((cat) => (
                <SelectItem
                  key={cat.id}
                  value={String(cat.id)}
                  className="text-slate-100"
                >
                  {cat.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card className="border-slate-700 bg-slate-800">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm text-slate-300">Tags</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <Input
            placeholder="Add tag and press Enter"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={addTag}
            className="border-slate-700 bg-slate-900 text-slate-100 placeholder:text-slate-500"
          />
          <div className="flex flex-wrap gap-1">
            {tags.map((tag) => (
              <Badge
                key={tag}
                variant="secondary"
                className="border-cyan-500/30 bg-cyan-500/10 text-cyan-400"
              >
                {tag}
                <button onClick={() => removeTag(tag)} className="ml-1">
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="border-slate-700 bg-slate-800">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm text-slate-300">Publish</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <Button
            variant="outline"
            onClick={onSaveDraft}
            disabled={isSaving}
            className="w-full border-slate-700 text-slate-300 hover:border-slate-600"
          >
            {isSaving ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Save className="mr-2 h-4 w-4" />
            )}
            Save as Draft
          </Button>
          <Button
            onClick={onPublish}
            disabled={isSaving}
            className="w-full bg-cyan-600 text-white hover:bg-cyan-700"
          >
            {isSaving ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Send className="mr-2 h-4 w-4" />
            )}
            Publish Now
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
