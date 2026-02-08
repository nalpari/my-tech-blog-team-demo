# Backend Architecture Summary

## Tech Stack
- **Language:** Kotlin 2.1.0
- **Framework:** Spring Boot 3.4.1
- **Build:** Gradle 8.12 with Kotlin DSL
- **JDK:** Amazon Corretto 21 (LTS)
- **Database:** PostgreSQL 17 (via JPA/Hibernate)
- **Auth:** JWT (JJWT 0.12.6) + Spring Security 6
- **Container:** Multi-stage Docker build with amazoncorretto:21-alpine

## Package Structure
```
com.devblog/
├── DevBlogApplication.kt          # Entry point
├── config/
│   ├── SecurityConfig.kt          # Spring Security filter chain, CORS, BCrypt
│   └── DataInitializer.kt         # Seed data (categories, tags, admin user)
├── controller/
│   ├── AuthController.kt          # POST /api/auth/{signup,login,refresh}
│   ├── ArticleController.kt       # CRUD /api/articles, search, category/author filter
│   ├── CategoryController.kt      # GET /api/categories
│   ├── TagController.kt           # GET /api/tags, /api/tags/trending
│   ├── SubscriberController.kt    # POST /api/subscribers
│   └── ImageController.kt         # POST/GET /api/images
├── dto/
│   ├── request/                   # SignupRequest, LoginRequest, ArticleRequest, SubscribeRequest
│   └── response/                  # AuthResponse, ArticleResponse, ArticleListResponse, etc.
├── entity/
│   ├── enums/                     # Role, ArticleStatus
│   ├── User.kt                    # JPA entity (class, not data class)
│   ├── Article.kt                 # ManyToOne(User, Category), ManyToMany(Tag)
│   ├── Category.kt
│   ├── Tag.kt
│   └── Subscriber.kt
├── exception/
│   ├── GlobalExceptionHandler.kt  # @RestControllerAdvice, validation errors
│   ├── ResourceNotFoundException.kt
│   └── DuplicateResourceException.kt
├── repository/
│   ├── UserRepository.kt
│   ├── ArticleRepository.kt       # Custom JPQL search, pagination
│   ├── CategoryRepository.kt
│   ├── TagRepository.kt           # Native query for trending tags
│   └── SubscriberRepository.kt
├── security/
│   ├── JwtProvider.kt             # Token generation/validation (HMAC-SHA256)
│   ├── JwtAuthenticationFilter.kt # OncePerRequestFilter, Bearer token extraction
│   └── CustomUserDetailsService.kt
└── service/
    ├── AuthService.kt             # Signup, login, refresh
    ├── ArticleService.kt          # CRUD, publish, search, pagination
    ├── CategoryService.kt
    ├── TagService.kt
    ├── SubscriberService.kt
    └── ImageService.kt            # File upload to local storage
```

## API Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | /api/auth/signup | No | Register new user |
| POST | /api/auth/login | No | Login, returns JWT |
| POST | /api/auth/refresh | No | Refresh access token |
| GET | /api/articles | No | List published articles (paginated) |
| GET | /api/articles/{slug} | No | Get article by slug |
| GET | /api/articles/search?q= | No | Search articles |
| GET | /api/articles/category/{slug} | No | Filter by category |
| GET | /api/articles/author/{id} | No | Filter by author |
| POST | /api/articles | Yes | Create article |
| PUT | /api/articles/{id} | Yes | Update article |
| PUT | /api/articles/{id}/publish | Yes | Publish draft |
| DELETE | /api/articles/{id} | Yes | Delete article |
| GET | /api/categories | No | List all categories |
| GET | /api/tags | No | List all tags |
| GET | /api/tags/trending | No | Top 10 trending tags |
| POST | /api/subscribers | No | Subscribe to newsletter |
| POST | /api/images | Yes | Upload image |
| GET | /api/images/{filename} | No | Serve image |

## Key Design Decisions
1. **Kotlin class for entities** (not data class) - JPA requires mutable state and proxy support
2. **Kotlin data class for DTOs** - Free copy(), equals(), hashCode(), toString()
3. **Extension functions for mapping** - `Article.toResponse()` keeps conversion close to usage
4. **Nullable return types** - `findBySlug(): Article?` replaces Java's Optional
5. **@field: annotation target** - Required for Jakarta Validation on Kotlin constructor params
6. **Stateless JWT auth** - No server sessions, token in Authorization header
7. **CommandLineRunner seed data** - Auto-populates categories, tags, admin user on first run
