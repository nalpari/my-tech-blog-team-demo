"use client";

import Link from "next/link";
import { Search, PenSquare, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/stores/auth-store";
import { SearchBar } from "@/components/common/search-bar";

export function Header() {
  const { user, logout } = useAuthStore();

  return (
    <header className="sticky top-0 z-50 border-b border-slate-700 bg-slate-900/80 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
        <div className="flex items-center gap-8">
          <Link href="/" className="text-xl font-bold text-cyan-500">
            DevBlog
          </Link>
          <nav className="hidden items-center gap-6 md:flex">
            <Link
              href="/"
              className="text-sm text-slate-300 transition-colors hover:text-slate-100"
            >
              Home
            </Link>
            <Link
              href="/category/engineering"
              className="text-sm text-slate-300 transition-colors hover:text-slate-100"
            >
              Categories
            </Link>
            <Link
              href="/about"
              className="text-sm text-slate-300 transition-colors hover:text-slate-100"
            >
              About
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <SearchBar />
          {user ? (
            <div className="flex items-center gap-3">
              <Link href="/write">
                <Button
                  size="sm"
                  className="bg-cyan-600 text-white hover:bg-cyan-700"
                >
                  <PenSquare className="mr-2 h-4 w-4" />
                  Write
                </Button>
              </Link>
              <Link href="/dashboard">
                <Button variant="ghost" size="sm" className="text-slate-300">
                  Dashboard
                </Button>
              </Link>
              <span className="text-sm text-slate-400">{user.name}</span>
              <Button
                variant="ghost"
                size="icon"
                onClick={logout}
                className="text-slate-400 hover:text-slate-100"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/login">
                <Button variant="ghost" size="sm" className="text-slate-300">
                  Log in
                </Button>
              </Link>
              <Link href="/signup">
                <Button
                  size="sm"
                  className="bg-cyan-600 text-white hover:bg-cyan-700"
                >
                  Sign up
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
