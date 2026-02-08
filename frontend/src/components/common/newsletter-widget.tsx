"use client";

import { useState } from "react";
import { Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import api from "@/lib/api";

export function NewsletterWidget() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post("/subscribers", { email });
      setStatus("success");
      setEmail("");
    } catch {
      setStatus("error");
    }
  };

  return (
    <Card className="border-slate-700 bg-slate-800">
      <CardHeader className="pb-2">
        <div className="flex items-center gap-2">
          <Mail className="h-5 w-5 text-cyan-500" />
          <h3 className="font-semibold text-slate-100">Newsletter</h3>
        </div>
        <p className="text-sm text-slate-400">
          Get the latest articles delivered to your inbox.
        </p>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-2">
          <Input
            type="email"
            placeholder="your@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="border-slate-700 bg-slate-900 text-slate-100 placeholder:text-slate-500"
          />
          <Button
            type="submit"
            className="w-full bg-cyan-600 text-white hover:bg-cyan-700"
          >
            Subscribe
          </Button>
          {status === "success" && (
            <p className="text-sm text-green-400">Subscribed successfully!</p>
          )}
          {status === "error" && (
            <p className="text-sm text-red-400">
              Something went wrong. Try again.
            </p>
          )}
        </form>
      </CardContent>
    </Card>
  );
}
