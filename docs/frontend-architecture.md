# Frontend Architecture Summary

## Tech Stack
- **Framework:** Next.js 16 with App Router (React 19)
- **Language:** TypeScript
- **Styling:** Tailwind CSS v4 + shadcn/ui components
- **State Management:** Zustand (auth store with localStorage persist)
- **Data Fetching:** TanStack React Query (infinite scroll, mutations)
- **HTTP Client:** Axios with JWT interceptor + token refresh
- **Markdown:** react-markdown + remark-gfm + rehype-highlight + rehype-slug

## Directory Structure
```
frontend/src/
├── app/                          # Next.js App Router pages
│   ├── layout.tsx                # Root layout (dark theme, Inter font, QueryProvider)
│   ├── page.tsx                  # Home page (article list + sidebar)
│   ├── _components/              # Page-specific client components
│   │   └── article-list.tsx      # Infinite scroll article list with tabs
│   ├── articles/[slug]/page.tsx  # Article detail (server component + markdown)
│   ├── (auth)/                   # Auth route group (centered card layout)
│   │   ├── layout.tsx
│   │   ├── login/page.tsx
│   │   └── signup/page.tsx
│   ├── (authenticated)/          # Protected route group
│   │   ├── write/page.tsx        # New article editor
│   │   ├── write/[id]/page.tsx   # Edit existing article
│   │   └── dashboard/page.tsx    # User article management
│   ├── search/page.tsx           # Search results
│   └── category/[slug]/page.tsx  # Category filter
├── components/
│   ├── ui/                       # shadcn/ui components (auto-generated)
│   ├── layout/                   # Header, Footer, Sidebar
│   ├── article/                  # ArticleCard, ArticleContent, CodeBlock, TOC, Share
│   ├── common/                   # SearchBar, CategoryBadge, Newsletter, Trending, Social
│   └── editor/                   # ArticleEditor, Toolbar, CoverImageUpload, ArticleSidebar
├── hooks/                        # React Query hooks
│   ├── use-articles.ts           # useArticles, useArticle, useSearchArticles
│   ├── use-article-mutation.ts   # useCreateArticle, useUpdateArticle, usePublishArticle, useDeleteArticle
│   └── use-auth.ts               # useLogin, useSignup
├── lib/
│   ├── api.ts                    # Axios instance with JWT interceptors
│   ├── query-client.ts           # TanStack Query client config
│   └── utils.ts                  # shadcn/ui utility (cn function)
├── providers/
│   └── query-provider.tsx        # QueryClientProvider wrapper
├── stores/
│   └── auth-store.ts             # Zustand auth state with persist
├── types/
│   └── index.ts                  # TypeScript interfaces matching backend DTOs
└── middleware.ts                  # Next.js middleware for route protection
```

## Design Theme
- **Background:** slate-900 (#0f172a)
- **Card background:** slate-800 (#1e293b)
- **Text:** slate-100 (#f1f5f9)
- **Accent:** cyan-500 (#06b6d4)
- **Border:** slate-700 (#334155)

## Key Patterns
1. **Server Components by default** - Article detail page fetches data server-side
2. **Client Components for interactivity** - Article list, editor, auth forms
3. **Route groups** - `(auth)` for login/signup layout, `(authenticated)` for protected routes
4. **Infinite scroll** - TanStack Query useInfiniteQuery for article lists
5. **JWT in Zustand** - Access/refresh tokens persisted to localStorage
6. **Axios interceptors** - Auto-attach Bearer token, auto-refresh on 401
