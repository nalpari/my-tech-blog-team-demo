"use client";

import { Button } from "@/components/ui/button";

interface ShareButtonsProps {
  title: string;
  slug: string;
}

export function ShareButtons({ title, slug }: ShareButtonsProps) {
  const getShareUrl = () => {
    if (typeof window === "undefined") return "";
    return `${window.location.origin}/articles/${slug}`;
  };

  const shareOnTwitter = () => {
    const url = getShareUrl();
    const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`;
    window.open(twitterUrl, "_blank");
  };

  const shareOnLinkedIn = () => {
    const url = getShareUrl();
    const linkedInUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;
    window.open(linkedInUrl, "_blank");
  };

  return (
    <div className="mt-4 flex items-center gap-3">
      <span className="text-sm text-slate-400">Share:</span>
      <Button
        variant="outline"
        size="sm"
        className="border-slate-700 text-slate-300 hover:border-slate-600"
        onClick={shareOnTwitter}
      >
        Twitter
      </Button>
      <Button
        variant="outline"
        size="sm"
        className="border-slate-700 text-slate-300 hover:border-slate-600"
        onClick={shareOnLinkedIn}
      >
        LinkedIn
      </Button>
    </div>
  );
}
