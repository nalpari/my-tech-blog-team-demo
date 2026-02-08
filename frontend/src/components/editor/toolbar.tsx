"use client";

import { Bold, Italic, Heading2, Code, List, Link, Image } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ToolbarProps {
  onInsert: (syntax: string) => void;
}

const tools = [
  { icon: Bold, label: "Bold", syntax: "**bold text**" },
  { icon: Italic, label: "Italic", syntax: "*italic text*" },
  { icon: Heading2, label: "Heading", syntax: "\n## Heading\n" },
  { icon: Code, label: "Code", syntax: "\n```\ncode here\n```\n" },
  { icon: List, label: "List", syntax: "\n- Item 1\n- Item 2\n- Item 3\n" },
  { icon: Link, label: "Link", syntax: "[link text](url)" },
  { icon: Image, label: "Image", syntax: "![alt text](image-url)" },
];

export function Toolbar({ onInsert }: ToolbarProps) {
  return (
    <div className="flex flex-wrap gap-1 rounded-lg border border-slate-700 bg-slate-800 p-2">
      {tools.map((tool) => (
        <Button
          key={tool.label}
          variant="ghost"
          size="sm"
          onClick={() => onInsert(tool.syntax)}
          className="h-8 w-8 p-0 text-slate-400 hover:bg-slate-700 hover:text-slate-200"
          title={tool.label}
        >
          <tool.icon className="h-4 w-4" />
        </Button>
      ))}
    </div>
  );
}
