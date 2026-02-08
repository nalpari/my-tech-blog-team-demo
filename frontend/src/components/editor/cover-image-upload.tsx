"use client";

import { useState, useCallback } from "react";
import { Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import api from "@/lib/api";

interface CoverImageUploadProps {
  coverImageUrl: string;
  onUpload: (url: string) => void;
}

export function CoverImageUpload({
  coverImageUrl,
  onUpload,
}: CoverImageUploadProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleUpload = async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    const res = await api.post("/images", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    onUpload(res.data.url);
  };

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file?.type.startsWith("image/")) {
        handleUpload(file);
      }
    },
    [handleUpload]
  );

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleUpload(file);
  };

  if (coverImageUrl) {
    return (
      <div className="relative overflow-hidden rounded-lg">
        <img
          src={coverImageUrl}
          alt="Cover"
          className="h-48 w-full object-cover"
        />
        <Button
          variant="ghost"
          size="icon"
          onClick={() => onUpload("")}
          className="absolute right-2 top-2 bg-slate-900/50 text-white hover:bg-slate-900/80"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>
    );
  }

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      className={`flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-8 transition-colors ${
        isDragging
          ? "border-cyan-500 bg-cyan-500/10"
          : "border-slate-700 bg-slate-800"
      }`}
    >
      <Upload className="mb-2 h-8 w-8 text-slate-400" />
      <p className="mb-2 text-sm text-slate-400">
        Drag & drop a cover image, or
      </p>
      <label className="cursor-pointer text-sm text-cyan-400 hover:text-cyan-300">
        browse files
        <input
          type="file"
          accept="image/*"
          onChange={handleFileSelect}
          className="hidden"
        />
      </label>
    </div>
  );
}
