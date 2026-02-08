# DevBlog E2E Test Scenarios

**Date**: 2026-02-08
**Tester**: E2E Test Agent (AI)
**Project**: DevBlog - Full-stack developer blog platform

---

## Test Environment

| Component   | Technology          | URL                    |
|-------------|---------------------|------------------------|
| Frontend    | Next.js 16.1.6      | http://localhost:3000   |
| Backend     | Spring Boot 3.4 / Kotlin | http://localhost:8080 |
| Database    | PostgreSQL 17       | localhost:5432          |
| State Mgmt  | Zustand + TanStack Query | Client-side       |
| Auth        | JWT (Access + Refresh tokens) | localStorage  |

---

## Build Verification Results

| Check                | Status | Details                                      |
|----------------------|--------|----------------------------------------------|
| Frontend build       | PASS   | `next build` compiled successfully in 7.8s, 11 routes generated |
| TypeScript check     | PASS   | `tsc --noEmit` passed with zero errors       |
| Static pages         | PASS   | 8 static pages pre-rendered successfully     |
| Dynamic routes       | PASS   | 3 dynamic routes configured (articles/[slug], category/[slug], write/[id]) |
| Middleware           | PASS   | Route protection middleware configured for /write and /dashboard |
| Issues found         | NOTE   | Next.js 16 deprecation warning: "middleware" file convention deprecated in favor of "proxy" |

---

## Test Scenario 1: User Registration Flow

**Priority**: Critical
**Route**: `/signup`
**API**: `POST /api/auth/signup`

### Preconditions
- User is not logged in (no auth-storage in localStorage)
- Backend and database are running

### Steps
1. Navigate to `/signup`
2. Verify the signup form renders with fields: Name, Email, Password
3. Verify "DevBlog" logo links to home page (`/`)
4. Verify password field has `minLength={8}` validation
5. Fill in:
   - Name: "Test User"
   - Email: "testuser@example.com"
   - Password: "SecurePass123"
6. Click "Create account" button
7. Wait for API response

### Expected Results
- `POST /api/auth/signup` returns 201 Created with `AuthResponse` body
- `AuthResponse` contains: `{ user: { id, name, email }, accessToken, refreshToken }`
- Zustand auth store (`auth-storage` in localStorage) is populated with user data and tokens
- User is redirected to home page (`/`)
- Header displays user name "Test User" instead of "Log in" / "Sign up" buttons
- Header shows "Write", "Dashboard", and logout icon

### Error Scenarios
- Submitting with existing email shows error: "Something went wrong. Please try again."
- Submitting with password < 8 characters is blocked by HTML validation
- Empty required fields are blocked by HTML `required` attribute

---

## Test Scenario 2: User Login Flow

**Priority**: Critical
**Route**: `/login`
**API**: `POST /api/auth/login`

### Preconditions
- A user account exists in the database
- User is not currently logged in

### Steps
1. Navigate to `/login`
2. Verify the login form renders with fields: Email, Password
3. Verify "Don't have an account? Sign up" link navigates to `/signup`
4. Fill in:
   - Email: "testuser@example.com"
   - Password: "SecurePass123"
5. Click "Sign in" button
6. Wait for API response

### Expected Results
- `POST /api/auth/login` returns 200 OK with `AuthResponse` body
- Zustand auth store is populated with user data and JWT tokens
- User is redirected to home page (`/`)
- Header shows authenticated state (Write button, Dashboard link, user name, logout icon)
- Loading spinner (`Loader2`) shows during API call

### Error Scenarios
- Invalid credentials show error: "Invalid email or password. Please try again."
- Submit button shows spinner and is disabled while request is pending (`isPending`)

---

## Test Scenario 3: Article Creation and Publishing

**Priority**: Critical
**Route**: `/write`
**APIs**: `POST /api/articles`, `PUT /api/articles/{id}/publish`

### Preconditions
- User is authenticated
- Categories exist in the database (from seed data)

### Steps
1. Navigate to `/write`
2. Verify the article editor renders with:
   - Title input field
   - Cover image upload component
   - Summary input (optional)
   - Markdown toolbar
   - Content textarea (Markdown)
   - Sidebar with: category selector, tag input, "Save Draft" and "Publish" buttons
3. Fill in article:
   - Title: "Introduction to Kotlin Coroutines"
   - Summary: "A beginner's guide to asynchronous programming in Kotlin"
   - Content: "## Getting Started\n\nKotlin coroutines provide..."
   - Select a category from dropdown
   - Add tags: ["kotlin", "coroutines", "async"]
4. Click "Save Draft"
5. Verify draft is saved successfully
6. Navigate to `/dashboard` to confirm draft appears with DRAFT badge
7. Return to editor via "Edit" button on dashboard
8. Click "Publish"
9. Verify redirect to article detail page

### Expected Results
- **Save Draft**: `POST /api/articles` returns 201 Created with article in DRAFT status
- **Publish**: `PUT /api/articles/{id}/publish` returns 200 with PUBLISHED status
- Word count and read time display correctly (e.g., "150 words", "~1 min read")
- TanStack Query cache is invalidated (`queryKey: ["articles"]`) on success
- User is redirected to `/articles/{slug}` after publish

### Editing Existing Article
- Navigate to `/write/{id}` loads existing article data via `GET /api/articles/{id}`
- All fields pre-populated from existing article
- `PUT /api/articles/{id}` updates the article

---

## Test Scenario 4: Article Detail View

**Priority**: High
**Route**: `/articles/[slug]`
**API**: `GET /api/articles/{slug}`

### Preconditions
- At least one published article exists

### Steps
1. Navigate to `/articles/{slug}` (e.g., from home page article card)
2. Verify article detail page renders

### Expected Results
- Article data fetched via server-side `fetch` with `{ next: { revalidate: 60 } }` (ISR)
- Page displays:
  - Category badge
  - Read time (e.g., "5 min read") with Clock icon
  - View count with Eye icon
  - Article title (h1)
  - Summary paragraph (if exists)
  - Author name and formatted date (e.g., "February 8, 2026")
  - Cover image (if exists)
  - Markdown-rendered content via `ArticleContent` component
  - Tags displayed as pills at the bottom
  - Share buttons
  - Table of contents in sidebar (desktop only, sticky positioned)
- SEO metadata generated via `generateMetadata`:
  - `<title>` set to article title
  - OpenGraph tags (type: "article", publishedTime, authors, tags)
  - Twitter card (summary_large_image)
  - OG image from cover image URL

### Error Handling
- Non-existent slug throws error "Article not found"
- `generateMetadata` returns `{ title: "Article not found" }` on error

---

## Test Scenario 5: Search Functionality

**Priority**: High
**Route**: `/search?q={query}`
**API**: `GET /api/articles/search?q={query}&page={page}&size=10`

### Preconditions
- Published articles exist in the database

### Steps
1. Locate the search bar in the header (visible on md+ screens)
2. Type "kotlin" in the search input
3. Press Enter to submit the form
4. Verify redirect to `/search?q=kotlin`
5. Verify search results page renders

### Expected Results
- URL updates to `/search?q=kotlin`
- Search input is cleared after submission
- Search results page shows:
  - Heading: `Search results for "kotlin"`
  - Total results count (e.g., "3 results found")
  - Article cards in a 3-column responsive grid
  - "Load more" button if `hasNextPage` is true
- `useSearchArticles` hook fires with `enabled: !!query`
- Infinite query pagination works with `getNextPageParam`
- Loading spinner shown during fetch
- "No articles found" message if empty results

### Edge Cases
- Empty query does not trigger search (`enabled: !!query`)
- Search page wrapped in `Suspense` with fallback spinner
- `useSearchParams()` hook requires client-side rendering

---

## Test Scenario 6: Category Filtering

**Priority**: High
**Route**: `/category/[slug]`
**APIs**: `GET /api/categories/{slug}`, `GET /api/articles/category/{categorySlug}`

### Preconditions
- Categories with published articles exist

### Steps
1. Click "Categories" in the header navigation (links to `/category/engineering`)
2. Verify category page renders with category name and description
3. Verify articles filtered by the selected category
4. Test pagination with "Load more" button

### Expected Results
- Category metadata fetched via `GET /api/categories/{slug}`
- Category name displayed as h1, description as subtitle
- Articles fetched via `useArticles({ category: slug })` which calls `/api/articles/category/{slug}`
- Article cards displayed in 2-column grid
- Sidebar with newsletter widget, trending topics, and social links (desktop)
- Infinite scroll pagination via TanStack Query `useInfiniteQuery`
- Empty state: "No articles in this category yet."

### Navigation
- Header nav: Home (`/`), Categories (`/category/engineering`), About (`/about`)
- Category badges on article cards link to respective category pages

---

## Test Scenario 7: Dashboard Management

**Priority**: High
**Route**: `/dashboard`
**API**: `GET /api/articles/author/{authorId}`, `DELETE /api/articles/{id}`, `PUT /api/articles/{id}/publish`

### Preconditions
- User is authenticated
- User has created articles (both draft and published)

### Steps
1. Navigate to `/dashboard`
2. Verify "My Articles" heading and "New Article" button
3. Verify tab filters: All, Drafts, Published
4. Click "Drafts" tab - verify only DRAFT articles shown
5. Click "Published" tab - verify only PUBLISHED articles shown
6. Click "All" tab - verify all articles shown
7. Test article actions:
   - Click "Edit" on an article - verify navigation to `/write/{id}`
   - Click "Publish" on a DRAFT article - verify status changes to PUBLISHED
   - Click "View" on a PUBLISHED article - verify navigation to `/articles/{slug}`
   - Click "Delete" on an article - verify article is removed

### Expected Results
- Articles fetched via `useArticles({ authorId: user.id, status: filterValue })`
- Tab state managed by `useState<string>("all")`
- Article cards show:
  - Title, status badge (green for PUBLISHED, yellow for DRAFT)
  - Summary (truncated 2 lines via `line-clamp-2`)
  - View count, category name, creation date
- Action buttons:
  - Edit: Always visible, links to `/write/{id}`
  - Publish: Only for DRAFT articles, calls `PUT /api/articles/{id}/publish`
  - View: Only for PUBLISHED articles, links to `/articles/{slug}`
  - Delete: Always visible, calls `DELETE /api/articles/{id}` (returns 204)
- Empty state: "No articles yet. Write your first article" with link to `/write`
- TanStack Query cache invalidated after publish/delete mutations

---

## Test Scenario 8: Route Protection (Middleware)

**Priority**: Critical
**File**: `middleware.ts`
**Protected Routes**: `/write`, `/write/*`, `/dashboard`, `/dashboard/*`

### Preconditions
- Test both authenticated and unauthenticated states

### Steps
1. **Unauthenticated Access**:
   - Clear localStorage (`auth-storage`)
   - Navigate to `/write`
   - Navigate to `/dashboard`
2. **Authenticated Access**:
   - Log in with valid credentials
   - Navigate to `/write`
   - Navigate to `/dashboard`

### Expected Results
- **Current Implementation Note**: The middleware passes through all requests (`NextResponse.next()`) because auth tokens are stored in localStorage (not cookies), making server-side verification impossible
- **Client-side Protection**: Auth check relies on Zustand store and client-side redirects
  - Unauthenticated users see the page shell but hooks like `useAuthStore((s) => s.user)` return `null`
  - Dashboard shows "No articles yet" for unauthenticated users (since `authorId` is undefined)
  - Article editor works without auth but API calls fail with 401

### Improvement Notes
- Consider implementing cookie-based token storage for proper server-side route protection
- Current approach has a brief flash of unauthenticated content before client-side redirect
- The middleware matcher is configured: `["/write/:path*", "/dashboard/:path*"]`

---

## Test Scenario 9: Newsletter Subscription

**Priority**: Medium
**Component**: `NewsletterWidget` (in Sidebar)
**API**: `POST /api/subscribers`

### Preconditions
- Home page or category page is loaded (sidebar visible on desktop)

### Steps
1. Navigate to home page on desktop viewport
2. Locate the "Newsletter" widget in the right sidebar
3. Verify widget shows Mail icon, title, and description
4. Enter email: "subscriber@example.com"
5. Click "Subscribe" button
6. Verify success feedback

### Expected Results
- `POST /api/subscribers` called with `{ email: "subscriber@example.com" }`
- Backend returns 201 Created
- Success message: "Subscribed successfully!" (green text)
- Email input is cleared after successful subscription
- State transitions: idle -> success

### Error Scenarios
- Duplicate email or server error shows: "Something went wrong. Try again." (red text)
- State transitions: idle -> error
- HTML `required` attribute prevents empty submission
- Email `type="email"` enforces format validation

---

## Test Scenario 10: JWT Token Refresh

**Priority**: Critical
**Mechanism**: Axios response interceptor
**API**: `POST /api/auth/refresh`

### Preconditions
- User is logged in with valid refresh token
- Access token has expired (or simulate 401 response)

### Steps
1. Log in to get initial access and refresh tokens
2. Wait for access token to expire (or force-expire)
3. Perform an authenticated API call (e.g., load dashboard)
4. Verify token refresh happens transparently

### Expected Results
- Axios interceptor detects 401 response (`error.response?.status === 401`)
- Interceptor checks `!original._retry` to prevent infinite loops
- `POST /api/auth/refresh` called with `{ refreshToken }` from localStorage
- New `accessToken` saved to localStorage (updating `auth-storage`)
- Original failed request retried with new token
- User experience is seamless - no visible interruption

### Error Scenarios
- If refresh fails (invalid/expired refresh token):
  - `auth-storage` removed from localStorage
  - User redirected to `/login` via `window.location.href`
  - All auth state cleared

### Implementation Details
- Retry flag (`_retry`) prevents infinite 401 loops
- Token stored in Zustand persist store with key `"auth-storage"`
- Interceptor reads directly from localStorage (not Zustand) for SSR compatibility

---

## Test Scenario 11: Image Upload for Articles

**Priority**: Medium
**Component**: `CoverImageUpload` (in ArticleEditor)
**API**: `POST /api/images`

### Preconditions
- User is authenticated
- User is on the article editor page (`/write`)

### Steps
1. Navigate to `/write`
2. Locate the cover image upload component
3. Select an image file (jpg/png)
4. Verify upload completes and preview shows

### Expected Results
- `POST /api/images` called with `multipart/form-data` containing the file
- Response: `{ url: "/api/images/{filename}" }`
- Cover image URL stored in editor state
- Image preview displayed in editor
- URL included in article request when saving (`coverImageUrl` field)

---

## Test Scenario 12: SEO and Metadata

**Priority**: Medium
**Files**: `sitemap.xml`, `robots.txt`, article `generateMetadata`

### Steps
1. Navigate to `/robots.txt` - verify it returns valid robots.txt
2. Navigate to `/sitemap.xml` - verify it returns valid sitemap (revalidates every 1 hour)
3. Navigate to an article page - inspect HTML head for metadata

### Expected Results
- `robots.txt`: Static route, properly configured
- `sitemap.xml`: Dynamic with `revalidate: 3600` (1 hour), lists all published articles
- Article pages include:
  - `<title>` tag with article title
  - OpenGraph meta tags (og:title, og:description, og:type=article, og:image)
  - Twitter card meta tags (twitter:card=summary_large_image)
  - Published time, author, and tag metadata

---

## Test Scenario 13: Logout Flow

**Priority**: High
**Component**: Header logout button

### Preconditions
- User is authenticated

### Steps
1. Verify header shows: Write button, Dashboard link, user name, logout icon
2. Click the logout icon button (LogOut icon)
3. Verify logout completes

### Expected Results
- `useAuthStore.logout()` called, which sets: `{ user: null, accessToken: null, refreshToken: null }`
- Zustand persist clears `auth-storage` from localStorage
- Header reverts to unauthenticated state: "Log in" and "Sign up" buttons
- Protected pages no longer show user-specific data

---

## Test Scenario 14: Responsive Layout

**Priority**: Medium
**Breakpoints**: Mobile, Tablet (md), Desktop (lg)

### Steps
1. Test home page at mobile width (< 768px)
2. Test home page at desktop width (>= 1024px)

### Expected Results
- **Mobile**:
  - Sidebar hidden (`hidden lg:block`)
  - Navigation links hidden (`hidden md:flex`)
  - Search bar hidden (`hidden md:block`)
  - Article grid: 1 column
- **Tablet (md+)**:
  - Navigation links visible
  - Search bar visible
- **Desktop (lg+)**:
  - Sidebar visible (newsletter, trending topics, social links)
  - Article grid: 2 columns in main area
  - Article detail: 3-column with table of contents sidebar

---

## API Endpoint Summary

| Method | Endpoint                             | Auth Required | Description                  |
|--------|--------------------------------------|---------------|------------------------------|
| POST   | `/api/auth/signup`                   | No            | Register new user            |
| POST   | `/api/auth/login`                    | No            | Login existing user          |
| POST   | `/api/auth/refresh`                  | No            | Refresh access token         |
| GET    | `/api/articles`                      | No            | List published articles      |
| GET    | `/api/articles/{slug}`               | No            | Get article by slug          |
| GET    | `/api/articles/search`               | No            | Search articles              |
| GET    | `/api/articles/category/{slug}`      | No            | Articles by category         |
| GET    | `/api/articles/author/{id}`          | No            | Articles by author           |
| GET    | `/api/articles/my`                   | Yes           | Current user's articles      |
| POST   | `/api/articles`                      | Yes           | Create new article           |
| PUT    | `/api/articles/{id}`                 | Yes           | Update article               |
| PUT    | `/api/articles/{id}/publish`         | Yes           | Publish draft article        |
| DELETE | `/api/articles/{id}`                 | Yes           | Delete article               |
| GET    | `/api/categories`                    | No            | List all categories          |
| GET    | `/api/categories/{slug}`             | No            | Get category by slug         |
| GET    | `/api/tags`                          | No            | List all tags                |
| GET    | `/api/tags/trending`                 | No            | Get trending tags            |
| POST   | `/api/subscribers`                   | No            | Subscribe to newsletter      |
| POST   | `/api/images`                        | Yes           | Upload image                 |
| GET    | `/api/images/{filename}`             | No            | Get uploaded image           |

---

## Frontend Route Summary

| Route               | Type    | Auth Required | Component/Page               |
|----------------------|---------|---------------|------------------------------|
| `/`                  | Static  | No            | HomePage (ArticleList + Sidebar) |
| `/login`             | Static  | No            | LoginPage                    |
| `/signup`            | Static  | No            | SignupPage                   |
| `/search`            | Static  | No            | SearchPage (client-side query) |
| `/articles/[slug]`   | Dynamic | No            | ArticlePage (SSR with ISR)   |
| `/category/[slug]`   | Dynamic | No            | CategoryPage (client-side)   |
| `/write`             | Static  | Yes*          | WritePage (new article)      |
| `/write/[id]`        | Dynamic | Yes*          | WritePage (edit article)     |
| `/dashboard`         | Static  | Yes*          | DashboardPage                |
| `/robots.txt`        | Static  | No            | SEO robots file              |
| `/sitemap.xml`       | Static  | No            | SEO sitemap (revalidate 1h)  |

*Auth enforced client-side via Zustand store, not server-side middleware

---

## Known Issues and Observations

### 1. Middleware Deprecation Warning
- **Severity**: Low
- **Detail**: Next.js 16 shows warning: `The "middleware" file convention is deprecated. Please use "proxy" instead.`
- **Impact**: Functional but should be migrated to the new `proxy` convention

### 2. Client-Side Auth Protection
- **Severity**: Medium
- **Detail**: Protected routes (`/write`, `/dashboard`) rely on client-side Zustand auth store rather than server-side middleware cookies
- **Impact**: Brief flash of unauthenticated state before client-side redirect; API calls will fail with 401 regardless

### 3. Dashboard Uses Author ID from Zustand Store
- **Severity**: Low
- **Detail**: `useArticles({ authorId: user?.id })` passes undefined if not logged in, which may cause unintended API calls
- **Impact**: Dashboard page accessible without auth but shows empty state

### 4. Article Fetch by ID in Editor
- **Severity**: Low
- **Detail**: `ArticleEditor` fetches article by ID (`/api/articles/${articleId}`) but the endpoint expects a slug, not an ID
- **Impact**: Edit existing article flow (`/write/{id}`) may not work correctly if the API resolves by slug only

---

## Test Coverage Summary

| Area                     | Scenarios | Priority Coverage |
|--------------------------|-----------|-------------------|
| Authentication           | 3 (signup, login, logout) | Critical |
| Article CRUD             | 2 (create/publish, detail view) | Critical |
| Search                   | 1                   | High     |
| Category Navigation      | 1                   | High     |
| Dashboard Management     | 1                   | High     |
| Route Protection         | 1                   | Critical |
| Newsletter               | 1                   | Medium   |
| Token Refresh            | 1                   | Critical |
| Image Upload             | 1                   | Medium   |
| SEO/Metadata             | 1                   | Medium   |
| Responsive Layout        | 1                   | Medium   |
| **Total**                | **14 scenarios**    |          |
