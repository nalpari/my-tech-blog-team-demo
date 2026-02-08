import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Sidebar } from "@/components/layout/sidebar";
import { ArticleList } from "@/app/_components/article-list";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-900">
      <Header />
      <main className="mx-auto max-w-7xl px-4 py-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <ArticleList />
          </div>
          <div className="hidden lg:block">
            <Sidebar />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
