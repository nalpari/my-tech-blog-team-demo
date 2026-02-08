import Link from "next/link";
import { Separator } from "@/components/ui/separator";

export function Footer() {
  return (
    <footer className="border-t border-slate-700 bg-slate-900">
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div>
            <Link href="/" className="text-xl font-bold text-cyan-500">
              DevBlog
            </Link>
            <p className="mt-4 text-sm text-slate-400">
              A modern developer blog platform for sharing knowledge, tutorials,
              and engineering insights.
            </p>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-slate-300">
              Resources
            </h3>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>
                <Link
                  href="/category/tutorials"
                  className="transition-colors hover:text-slate-100"
                >
                  Tutorials
                </Link>
              </li>
              <li>
                <Link
                  href="/category/snippets"
                  className="transition-colors hover:text-slate-100"
                >
                  Code Snippets
                </Link>
              </li>
              <li>
                <Link
                  href="/category/engineering"
                  className="transition-colors hover:text-slate-100"
                >
                  Engineering
                </Link>
              </li>
              <li>
                <Link
                  href="/category/devops"
                  className="transition-colors hover:text-slate-100"
                >
                  DevOps
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-slate-300">
              Community
            </h3>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>
                <span className="transition-colors hover:text-slate-100">
                  GitHub
                </span>
              </li>
              <li>
                <span className="transition-colors hover:text-slate-100">
                  Twitter
                </span>
              </li>
              <li>
                <span className="transition-colors hover:text-slate-100">
                  Discord
                </span>
              </li>
            </ul>
          </div>
        </div>

        <Separator className="my-8 bg-slate-700" />

        <p className="text-center text-sm text-slate-500">
          &copy; {new Date().getFullYear()} DevBlog. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
