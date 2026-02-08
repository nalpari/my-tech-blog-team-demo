# DevBlog Code Review Report

**Date:** 2026-02-08
**Reviewer:** Critical Advocate (AI)
**Scope:** Full-stack code review of backend (Spring Boot 3.4 + Kotlin) and frontend (Next.js + React)

---

## Summary

| Severity | Count |
|----------|-------|
| CRITICAL | 4 |
| HIGH | 7 |
| MEDIUM | 8 |
| LOW | 5 |
| **Total** | **24** |

---

## Critical Issues

### [CR-001] View Count Mutation Inside Read-Only Transaction
- **File:** `backend/src/main/kotlin/com/devblog/service/ArticleService.kt:62-69`
- **Description:** The `getBySlug()` method is annotated with `@Transactional(readOnly = true)` but mutates `article.viewCount++` and calls `articleRepository.save(article)`. This is contradictory — the read-only transaction may silently discard the write, or depending on the JPA provider and datasource configuration, it could throw an exception at runtime. The view count increment will be unreliable.
- **Suggested Fix:** Remove `@Transactional(readOnly = true)` from `getBySlug()`, or extract the view count increment into a separate method with its own writable transaction. Better yet, use a dedicated `@Modifying @Query("UPDATE Article a SET a.viewCount = a.viewCount + 1 WHERE a.slug = :slug")` to avoid loading the full entity for a counter increment and prevent race conditions.

### [CR-002] Path Traversal Vulnerability in Image Service
- **File:** `backend/src/main/kotlin/com/devblog/service/ImageService.kt:28-29`
- **File:** `backend/src/main/kotlin/com/devblog/controller/ImageController.kt:19-24`
- **Description:** The `getImagePath()` method directly resolves user-supplied `filename` against the upload directory without any path traversal sanitization. An attacker could request `/api/images/../../etc/passwd` (or URL-encoded equivalents) to read arbitrary files on the server. This is a classic **OWASP A01: Broken Access Control** / **Path Traversal** vulnerability.
- **Suggested Fix:** Validate that the resolved path is still within the upload directory:
  ```kotlin
  fun getImagePath(filename: String): Path {
      val resolved = Paths.get(uploadDir).resolve(filename).normalize()
      require(resolved.startsWith(Paths.get(uploadDir).normalize())) {
          "Invalid filename"
      }
      return resolved
  }
  ```

### [CR-003] No File Type Validation on Image Upload
- **File:** `backend/src/main/kotlin/com/devblog/service/ImageService.kt:16-26`
- **Description:** The upload endpoint accepts any file type — there is no content-type validation, no magic-byte checking, and the extension is derived solely from the original filename. An attacker could upload a `.jsp`, `.html`, or malicious executable file. The file extension extraction via `substringAfterLast('.', "png")` defaults to `png` but doesn't validate the actual extension or content type. Combined with CR-002, this could allow stored XSS or remote code execution.
- **Suggested Fix:** Validate the file's content type against an allowlist (`image/jpeg`, `image/png`, `image/gif`, `image/webp`), validate the file extension, set a max file size (already configured in `application.yml`, good), and optionally verify magic bytes.

### [CR-004] Hardcoded JWT Secret in Application Config
- **File:** `backend/src/main/resources/application.yml:24`
- **Description:** The JWT secret has a hardcoded default value: `default-dev-secret-key-that-is-at-least-256-bits-long-for-hmac-sha256`. While environment variable override exists (`${JWT_SECRET:...}`), if the environment variable is not set in production, this default will be used. This is a **critical security risk** — anyone who reads the source code can forge valid JWT tokens for any user.
- **Suggested Fix:** Remove the default value so the application fails to start without a proper secret configured: `secret: ${JWT_SECRET}`. Add a startup validation check for the secret key strength.

---

## High Issues

### [HI-001] Slug Collision on Article Create/Update
- **File:** `backend/src/main/kotlin/com/devblog/service/ArticleService.kt:33,115`
- **Description:** The `slugify()` function generates slugs from article titles, but there is no uniqueness check before saving. The `Article` entity has `@Column(unique = true)` on slug, so a database-level constraint violation will be thrown as an unhandled exception (likely a `DataIntegrityViolationException`), resulting in a 500 error instead of a user-friendly message. Two articles titled "Hello World" would collide.
- **Suggested Fix:** Check for slug uniqueness before saving and append a numeric suffix (e.g., `hello-world-2`) if needed. Alternatively, catch `DataIntegrityViolationException` and return a proper 409 response.

### [HI-002] Admin Account Seeded with Weak Hardcoded Password
- **File:** `backend/src/main/kotlin/com/devblog/config/DataInitializer.kt:49-58`
- **Description:** The admin account is created with the password `admin1234`. This is a weak, predictable password. If the DataInitializer runs in production (it will, since there's no profile guard), the admin account with this password will be created.
- **Suggested Fix:** Guard the DataInitializer with a Spring profile (e.g., `@Profile("dev")`) so it does not run in production. Or require the admin password to be provided via environment variable.

### [HI-003] No Authorization Check for Article Author Endpoints
- **File:** `backend/src/main/kotlin/com/devblog/controller/ArticleController.kt:44-49`
- **Description:** The `GET /api/articles/author/{authorId}` endpoint is publicly accessible (it matches `GET /api/articles/**` which is `permitAll()`). Any unauthenticated user can fetch any author's articles including drafts by passing a `status=DRAFT` parameter. Draft articles should only be visible to their author.
- **Suggested Fix:** Either remove the `status` parameter from the public endpoint, or add authorization logic to check that the requesting user is the article author before returning draft articles.

### [HI-004] Refresh Token Not Invalidated After Use
- **File:** `backend/src/main/kotlin/com/devblog/service/AuthService.kt:46-54`
- **Description:** The refresh token endpoint generates new access and refresh tokens but never invalidates the old refresh token. This means a stolen refresh token can be used indefinitely to generate new access tokens even after the legitimate user has refreshed. There is no token blacklist or rotation mechanism.
- **Suggested Fix:** Implement refresh token rotation — after using a refresh token, invalidate it (store used tokens in DB or use a token family approach). Alternatively, store refresh tokens in the database with an expiry and mark them as used after a refresh.

### [HI-005] Middleware Route Protection is Effectively a No-Op
- **File:** `frontend/src/middleware.ts:1-25`
- **Description:** The Next.js middleware identifies protected routes (`/write`, `/dashboard`) but always returns `NextResponse.next()` regardless. The comments acknowledge this limitation ("we can't check server-side"), but this means there is **zero server-side route protection**. A user without authentication can access `/write` and `/dashboard` routes and see the page HTML before client-side JavaScript runs and potentially redirects them.
- **Suggested Fix:** Store the authentication token in an httpOnly cookie (in addition to or instead of localStorage) so the middleware can verify it server-side. Alternatively, accept the limitation but add explicit client-side redirect logic in the protected page components (currently the dashboard fetches user articles but doesn't redirect if `user` is null).

### [HI-006] Token Refresh Race Condition in Axios Interceptor
- **File:** `frontend/src/lib/api.ts:21-49`
- **Description:** When multiple concurrent requests receive 401 errors, each one independently triggers a refresh token request. This creates a race condition: multiple refresh requests are sent simultaneously, potentially invalidating each other (if server-side token rotation is implemented). The `_retry` flag only prevents retrying the same request, not concurrent refresh attempts.
- **Suggested Fix:** Implement a request queue pattern — when the first 401 is received, set a "refreshing" flag and queue subsequent failed requests. Once the refresh completes, replay all queued requests with the new token.

### [HI-007] XSS Risk in Markdown Rendering
- **File:** `frontend/src/components/article/article-content.tsx:14-41`
- **Description:** The `ReactMarkdown` component renders user-supplied markdown content. While `react-markdown` is generally safe by default (it doesn't render raw HTML), the use of `rehype-highlight` and other rehype plugins could potentially allow certain HTML elements through. More importantly, `rehype-autolink-headings` inserts anchor elements with generated href attributes. If the markdown content contains crafted headings, this could create unexpected link targets.
- **Suggested Fix:** Add `rehype-sanitize` to the plugin chain to ensure all output is sanitized. Configure it to allow only the HTML elements needed for markdown rendering.

---

## Medium Issues

### [MI-001] N+1 Query Potential in Article List Queries
- **File:** `backend/src/main/kotlin/com/devblog/service/ArticleService.kt:155-176`
- **Description:** The `toResponse()` extension function accesses `article.author`, `article.category`, and `article.tags` — all of which are lazy-loaded relationships. When converting a page of articles to responses, this triggers N+1 queries: 1 query for articles, then N queries for each author, N for categories, and N for tags. This will cause significant performance degradation as the article count grows.
- **Suggested Fix:** Use `@EntityGraph` or JPQL `JOIN FETCH` queries in the repository to eagerly load associated entities when fetching article lists. For example:
  ```kotlin
  @Query("SELECT a FROM Article a JOIN FETCH a.author JOIN FETCH a.category LEFT JOIN FETCH a.tags WHERE a.status = :status")
  ```

### [MI-002] Image Controller Always Returns PNG Content Type
- **File:** `backend/src/main/kotlin/com/devblog/controller/ImageController.kt:19-24`
- **Description:** The `get()` endpoint hardcodes `MediaType.IMAGE_PNG` for all served images, regardless of the actual file type. If a user uploads a JPEG or WebP image, the browser receives it with the wrong content type, which could cause rendering issues or incorrect caching.
- **Suggested Fix:** Detect the content type from the file extension or use `Files.probeContentType()`:
  ```kotlin
  val contentType = Files.probeContentType(path) ?: "application/octet-stream"
  ```

### [MI-003] Slugify Function Strips Non-ASCII Characters
- **File:** `backend/src/main/kotlin/com/devblog/service/ArticleService.kt:141-145`
- **Description:** The `slugify()` function uses `[^a-z0-9\\s-]` which removes all non-ASCII characters. This means article titles in languages like Korean, Japanese, or Chinese will produce empty slugs, and articles with accented characters (é, ñ, ü) will lose those characters. This effectively makes the blog English-only.
- **Suggested Fix:** Use a Unicode-aware slug library or transliterate non-ASCII characters. At minimum, detect empty slug results and fall back to a UUID-based slug.

### [MI-004] Error Response Leaks Internal Information
- **File:** `backend/src/main/kotlin/com/devblog/exception/GlobalExceptionHandler.kt:20-22`
- **Description:** The `handleBadRequest()` handler passes `ex.message` directly to the client for all `IllegalArgumentException` and `IllegalStateException` errors. While this is useful for validation messages, it could also leak internal error details (e.g., database constraint names, internal method names) if an unexpected IllegalArgumentException is thrown from a library.
- **Suggested Fix:** Use specific exception types with user-friendly messages instead of relying on `IllegalArgumentException`. The custom `ResourceNotFoundException` and `DuplicateResourceException` are good examples — extend this pattern.

### [MI-005] No CSRF Protection
- **File:** `backend/src/main/kotlin/com/devblog/config/SecurityConfig.kt:30`
- **Description:** CSRF protection is disabled (`.csrf { it.disable() }`). While this is common for stateless JWT-based APIs, the frontend stores tokens in localStorage and sends them via the Authorization header, which is not vulnerable to CSRF. However, if cookies are ever introduced for token storage (as suggested in HI-005), CSRF protection would need to be re-enabled.
- **Suggested Fix:** This is acceptable for the current architecture (JWT in localStorage + Authorization header). Document the decision. If cookies are added later, re-enable CSRF with proper configuration.

### [MI-006] Missing Password Strength Validation
- **File:** `backend/src/main/kotlin/com/devblog/dto/request/SignupRequest.kt:10`
- **Description:** Password validation only checks `@Size(min = 8)`. There is no check for complexity (uppercase, lowercase, digits, special characters). Passwords like `aaaaaaaa` would pass validation.
- **Suggested Fix:** Add a pattern constraint or custom validator for password complexity, e.g., `@Pattern(regexp = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d).+$")`.

### [MI-007] Zustand Store Hydration Mismatch
- **File:** `frontend/src/stores/auth-store.ts:13-30`
- **File:** `frontend/src/components/layout/header.tsx:10`
- **Description:** The Zustand store with `persist` middleware reads from `localStorage` on the client side, but during server-side rendering, the store will have null values. Components like `Header` that read `user` from the store will render the logged-out state on the server and then flash to the logged-in state on the client. This causes a hydration mismatch warning and visual flicker.
- **Suggested Fix:** Use `useEffect` + `useState` pattern to defer reading from the store until after hydration, or use Zustand's `onRehydrateStorage` callback to suppress rendering until hydration completes.

### [MI-008] Delete Article Has No Confirmation
- **File:** `frontend/src/app/(authenticated)/dashboard/page.tsx:148-156`
- **Description:** The delete button immediately calls `deleteMutation.mutate(article.id)` without any confirmation dialog. A single accidental click permanently deletes an article. This is a poor UX pattern for destructive operations.
- **Suggested Fix:** Add a confirmation dialog (e.g., using the existing `Dialog` component from shadcn/ui) before executing the delete mutation.

---

## Low Issues

### [LO-001] Missing Error Boundary for Server Component Data Fetching
- **File:** `frontend/src/app/articles/[slug]/page.tsx:14-21`
- **Description:** The `getArticle()` server function throws an error if the fetch fails, but there is no `error.tsx` boundary in the route to catch it. This will result in the Next.js default error page being shown instead of a styled 404 page.
- **Suggested Fix:** Add an `error.tsx` file in the `app/articles/[slug]/` directory, or use `notFound()` from `next/navigation` for 404 cases.

### [LO-002] Unused Custom Exceptions
- **File:** `backend/src/main/kotlin/com/devblog/exception/ResourceNotFoundException.kt`
- **File:** `backend/src/main/kotlin/com/devblog/exception/DuplicateResourceException.kt`
- **Description:** `ResourceNotFoundException` and `DuplicateResourceException` are defined and handled in the `GlobalExceptionHandler`, but they are never actually thrown anywhere in the codebase. Services use `IllegalArgumentException` and `IllegalStateException` instead. This makes the exception hierarchy unused.
- **Suggested Fix:** Replace `IllegalArgumentException("Article not found")` with `ResourceNotFoundException("Article not found")` throughout the services for proper HTTP 404 responses, and use `DuplicateResourceException` for duplicate email/slug conflicts for proper 409 responses.

### [LO-003] Inconsistent Error Messages Across Frontend
- **File:** `frontend/src/app/(auth)/login/page.tsx:63-66`
- **File:** `frontend/src/app/(auth)/signup/page.tsx:76-79`
- **Description:** The login page shows "Invalid email or password" for all errors, while the signup page shows "Something went wrong". Neither inspects the actual error response from the backend. The user gets no useful feedback (e.g., "Email already registered" from the signup endpoint is discarded).
- **Suggested Fix:** Extract the error message from the API response (`error.response?.data?.message`) and display it to the user.

### [LO-004] Cover Image Uses `<img>` Tag Instead of Next.js Image
- **File:** `frontend/src/app/articles/[slug]/page.tsx:110-115`
- **File:** `frontend/src/components/editor/cover-image-upload.tsx:48-50`
- **Description:** Cover images use raw `<img>` HTML tags instead of Next.js `Image` component. This misses out on Next.js automatic image optimization (lazy loading, responsive sizes, format conversion, CDN caching).
- **Suggested Fix:** Use `next/image` component with appropriate `width`, `height`, and `sizes` props. For user-uploaded images, configure the `remotePatterns` in `next.config.js`.

### [LO-005] Native Query in TagRepository is Not Portable
- **File:** `backend/src/main/kotlin/com/devblog/repository/TagRepository.kt:11-17`
- **Description:** The `findTrendingTags()` query uses `nativeQuery = true` with PostgreSQL-specific syntax (`LIMIT 10`). This query will fail if the database is switched to another provider (e.g., H2 for testing). While the project explicitly uses PostgreSQL, this reduces testability.
- **Suggested Fix:** Rewrite as a JPQL query with `Pageable`, or accept the limitation and document it.

---

## Positive Observations

1. **Clean Architecture Separation:** The codebase follows a clear layered architecture with proper separation between controllers, services, repositories, and DTOs. Entity objects are never directly exposed to the API.

2. **Proper Use of Kotlin Idioms:** The code makes good use of Kotlin features — data classes for DTOs, extension functions for mapping, null safety with `?.` and `?:` operators, and scope functions like `apply`.

3. **Well-Structured Frontend:** The frontend follows Next.js App Router conventions properly with route groups (`(auth)`, `(authenticated)`), proper use of server vs client components, and TanStack Query for data fetching.

4. **Good DTO Design:** The request/response DTOs properly use Jakarta Validation annotations (`@NotBlank`, `@Email`, `@Size`) for input validation, and the response types match cleanly between backend and frontend TypeScript interfaces.

5. **Security Basics in Place:** BCrypt password hashing, JWT-based stateless authentication, CORS configuration, and proper `@AuthenticationPrincipal` usage in controllers demonstrate security awareness.

6. **Pagination Support:** Article list endpoints support pagination, sorting, and filtering — good for scalability.

7. **Type-Safe Frontend:** TypeScript types mirror backend DTOs accurately, and TanStack Query hooks are properly typed with generics.

8. **SEO Consideration:** Dynamic metadata generation for article pages, sitemap, robots.txt, and Open Graph / Twitter card tags show attention to SEO.

---

## Recommendations

### Priority 1: Security Fixes
1. Fix path traversal in ImageService (CR-002) — this is exploitable as-is
2. Add file type validation for uploads (CR-003)
3. Remove hardcoded JWT secret default (CR-004)
4. Guard DataInitializer with dev profile (HI-002)
5. Fix draft article exposure via public author endpoint (HI-003)

### Priority 2: Data Integrity
6. Fix the read-only transaction + view count mutation conflict (CR-001)
7. Add slug uniqueness handling (HI-001)
8. Implement refresh token rotation or invalidation (HI-004)

### Priority 3: Performance
9. Add JOIN FETCH to article list queries to prevent N+1 (MI-001)
10. Fix image content type detection (MI-002)

### Priority 4: UX & Quality
11. Add delete confirmation dialog (MI-008)
12. Use custom exceptions consistently (LO-002)
13. Display backend error messages on frontend (LO-003)
14. Add hydration-safe auth state handling (MI-007)

### Priority 5: Testing
15. Add unit tests for service layer (especially ArticleService, AuthService)
16. Add integration tests for security configuration
17. Add E2E tests for critical user flows (login, article CRUD)

---

*End of Code Review Report*
