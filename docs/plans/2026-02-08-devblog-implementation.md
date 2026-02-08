# DevBlog Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Full-stack developer blog platform with Next.js frontend, Spring Boot 3 + Kotlin backend, and PostgreSQL database, deployed via Docker Compose.

**Architecture:** Monorepo with `frontend/` (Next.js 16 App Router) and `backend/` (Spring Boot 3.4 + Kotlin + Gradle Kotlin DSL) directories. PostgreSQL is the data store. All services are containerized and orchestrated with Docker Compose. Frontend calls Backend REST APIs via TanStack Query. JWT-based authentication with Zustand for client state.

**Tech Stack:** Next.js 16, Tailwind CSS, shadcn/ui, Zustand, TanStack Query, Spring Boot 3.4, Kotlin 2.1, Corretto JDK 21, PostgreSQL 17, Docker, Docker Compose

---

## Phase 1: Project Scaffolding & Infrastructure

### Task 1: Initialize Monorepo Structure

**Files:**
- Create: `docker-compose.yml`
- Create: `.gitignore`
- Create: `.env.example`

**Step 1: Create project root structure**

```bash
cd /mnt/d/dev/my-tech-blog
mkdir -p frontend backend
```

**Step 2: Create .gitignore**

```gitignore
# Dependencies
node_modules/
.pnp
.pnp.js

# Build
.next/
out/
build/
dist/
target/

# Environment
.env
.env.local
.env.*.local

# IDE
.idea/
.vscode/
*.iml
*.swp

# OS
.DS_Store
Thumbs.db

# Docker
*.log

# Gradle
.gradle/
```

**Step 3: Create .env.example**

```env
# Database
POSTGRES_DB=devblog
POSTGRES_USER=devblog
POSTGRES_PASSWORD=devblog_password

# Backend
SPRING_DATASOURCE_URL=jdbc:postgresql://db:5432/devblog
SPRING_DATASOURCE_USERNAME=devblog
SPRING_DATASOURCE_PASSWORD=devblog_password
JWT_SECRET=your-jwt-secret-key-min-256-bits-long-for-hmac-sha256-algorithm
JWT_ACCESS_EXPIRATION=3600000
JWT_REFRESH_EXPIRATION=604800000

# Frontend
NEXT_PUBLIC_API_URL=http://localhost:8080/api
```

**Step 4: Create docker-compose.yml**

```yaml
services:
  db:
    image: postgres:17-alpine
    container_name: devblog-db
    environment:
      POSTGRES_DB: ${POSTGRES_DB}
      POSTGRES_USER: ${POSTGRES_USER}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ${POSTGRES_USER} -d ${POSTGRES_DB}"]
      interval: 10s
      timeout: 5s
      retries: 5

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    container_name: devblog-backend
    environment:
      SPRING_DATASOURCE_URL: ${SPRING_DATASOURCE_URL}
      SPRING_DATASOURCE_USERNAME: ${SPRING_DATASOURCE_USERNAME}
      SPRING_DATASOURCE_PASSWORD: ${SPRING_DATASOURCE_PASSWORD}
      JWT_SECRET: ${JWT_SECRET}
      JWT_ACCESS_EXPIRATION: ${JWT_ACCESS_EXPIRATION}
      JWT_REFRESH_EXPIRATION: ${JWT_REFRESH_EXPIRATION}
    ports:
      - "8080:8080"
    depends_on:
      db:
        condition: service_healthy

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    container_name: devblog-frontend
    environment:
      NEXT_PUBLIC_API_URL: ${NEXT_PUBLIC_API_URL}
    ports:
      - "3000:3000"
    depends_on:
      - backend

volumes:
  postgres_data:
```

**Step 5: Commit**

```bash
git init
git add .gitignore .env.example docker-compose.yml
git commit -m "chore: initialize monorepo structure with Docker Compose"
```

---

### Task 2: Initialize Spring Boot 3.4 + Kotlin Backend

**Files:**
- Create: `backend/build.gradle.kts`
- Create: `backend/settings.gradle.kts`
- Create: `backend/gradle.properties`
- Create: `backend/src/main/kotlin/com/devblog/DevBlogApplication.kt`
- Create: `backend/src/main/resources/application.yml`
- Create: `backend/Dockerfile`

**Step 1: Create Gradle Kotlin DSL build file**

`backend/build.gradle.kts`:
```kotlin
plugins {
    kotlin("jvm") version "2.1.0"
    kotlin("plugin.spring") version "2.1.0"
    kotlin("plugin.jpa") version "2.1.0"
    id("org.springframework.boot") version "3.4.1"
    id("io.spring.dependency-management") version "1.1.7"
}

group = "com.devblog"
version = "0.0.1-SNAPSHOT"

java {
    toolchain {
        languageVersion = JavaLanguageVersion.of(21)
    }
}

repositories {
    mavenCentral()
}

dependencies {
    // Spring Boot Starters
    implementation("org.springframework.boot:spring-boot-starter-web")
    implementation("org.springframework.boot:spring-boot-starter-data-jpa")
    implementation("org.springframework.boot:spring-boot-starter-validation")
    implementation("org.springframework.boot:spring-boot-starter-security")

    // Kotlin
    implementation("com.fasterxml.jackson.module:jackson-module-kotlin")
    implementation("org.jetbrains.kotlin:kotlin-reflect")

    // Database
    runtimeOnly("org.postgresql:postgresql")

    // JWT
    implementation("io.jsonwebtoken:jjwt-api:0.12.6")
    runtimeOnly("io.jsonwebtoken:jjwt-impl:0.12.6")
    runtimeOnly("io.jsonwebtoken:jjwt-jackson:0.12.6")

    // Test
    testImplementation("org.springframework.boot:spring-boot-starter-test")
    testImplementation("org.springframework.security:spring-security-test")
    testImplementation("org.jetbrains.kotlin:kotlin-test-junit5")
    testRuntimeOnly("org.junit.platform:junit-platform-launcher")
}

kotlin {
    compilerOptions {
        freeCompilerArgs.addAll("-Xjsr305=strict")
    }
}

allOpen {
    annotation("jakarta.persistence.Entity")
    annotation("jakarta.persistence.MappedSuperclass")
    annotation("jakarta.persistence.Embeddable")
}

tasks.withType<Test> {
    useJUnitPlatform()
}
```

> **Note:** `kotlin("plugin.spring")` automatically opens Spring-annotated classes (`@Component`, `@Service`, `@Configuration`, etc.). `kotlin("plugin.jpa")` generates no-arg constructors for JPA entities. The `allOpen` block ensures JPA entities are non-final so Hibernate proxies work correctly.

`backend/settings.gradle.kts`:
```kotlin
rootProject.name = "devblog-backend"
```

`backend/gradle.properties`:
```properties
org.gradle.jvmargs=-Xmx1024m
kotlin.code.style=official
```

**Step 2: Create Application entry point**

`backend/src/main/kotlin/com/devblog/DevBlogApplication.kt`:
```kotlin
package com.devblog

import org.springframework.boot.autoconfigure.SpringBootApplication
import org.springframework.boot.runApplication

@SpringBootApplication
class DevBlogApplication

fun main(args: Array<String>) {
    runApplication<DevBlogApplication>(*args)
}
```

**Step 3: Create application.yml**

`backend/src/main/resources/application.yml`:
```yaml
spring:
  datasource:
    url: ${SPRING_DATASOURCE_URL:jdbc:postgresql://localhost:5432/devblog}
    username: ${SPRING_DATASOURCE_USERNAME:devblog}
    password: ${SPRING_DATASOURCE_PASSWORD:devblog_password}
    driver-class-name: org.postgresql.Driver
  jpa:
    hibernate:
      ddl-auto: update
    show-sql: false
    properties:
      hibernate:
        dialect: org.hibernate.dialect.PostgreSQLDialect
        format_sql: true
  servlet:
    multipart:
      max-file-size: 10MB
      max-request-size: 10MB

server:
  port: 8080

jwt:
  secret: ${JWT_SECRET:default-dev-secret-key-that-is-at-least-256-bits-long-for-hmac-sha256}
  access-expiration: ${JWT_ACCESS_EXPIRATION:3600000}
  refresh-expiration: ${JWT_REFRESH_EXPIRATION:604800000}

logging:
  level:
    com.devblog: DEBUG
    org.springframework.security: DEBUG
```

**Step 4: Create Dockerfile**

`backend/Dockerfile`:
```dockerfile
# Build stage
FROM amazoncorretto:21-alpine AS build
WORKDIR /app
COPY gradle/ gradle/
COPY gradlew build.gradle.kts settings.gradle.kts gradle.properties ./
RUN chmod +x gradlew && ./gradlew dependencies --no-daemon
COPY src/ src/
RUN ./gradlew bootJar --no-daemon

# Runtime stage
FROM amazoncorretto:21-alpine
WORKDIR /app
COPY --from=build /app/build/libs/*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
```

**Step 5: Add Gradle Wrapper**

```bash
cd /mnt/d/dev/my-tech-blog/backend
gradle wrapper --gradle-version 8.12
```

**Step 6: Commit**

```bash
git add backend/
git commit -m "feat: initialize Spring Boot 3.4 + Kotlin backend with Gradle Kotlin DSL"
```

---

### Task 3: Initialize Next.js 16 Frontend

**Files:**
- Create: `frontend/` (via create-next-app)
- Create: `frontend/Dockerfile`

**Step 1: Create Next.js project**

```bash
cd /mnt/d/dev/my-tech-blog
npx create-next-app@latest frontend \
  --typescript \
  --tailwind \
  --eslint \
  --app \
  --src-dir \
  --import-alias "@/*" \
  --turbopack
```

**Step 2: Install dependencies**

```bash
cd /mnt/d/dev/my-tech-blog/frontend
npm install zustand @tanstack/react-query
npm install -D @tanstack/eslint-plugin-query
```

**Step 3: Initialize shadcn/ui**

```bash
npx shadcn@latest init
```
- Style: Default
- Base color: Slate
- CSS variables: Yes

**Step 4: Install shadcn components (needed for blog)**

```bash
npx shadcn@latest add button input card badge avatar separator dropdown-menu dialog sheet tabs textarea select toast command
```

**Step 5: Create Dockerfile**

`frontend/Dockerfile`:
```dockerfile
# Build stage
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

# Runtime stage
FROM node:22-alpine
WORKDIR /app
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/public ./public
EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"
CMD ["node", "server.js"]
```

**Step 6: Update next.config.ts for standalone output**

`frontend/next.config.ts`:
```typescript
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  images: {
    remotePatterns: [
      {
        protocol: "http",
        hostname: "localhost",
        port: "8080",
      },
    ],
  },
};

export default nextConfig;
```

**Step 7: Commit**

```bash
git add frontend/
git commit -m "feat: initialize Next.js 16 frontend with Tailwind, shadcn/ui, Zustand, TanStack Query"
```

---

## Phase 2: Backend - Domain & Data Layer

### Task 4: Create Kotlin JPA Entities

**Files:**
- Create: `backend/src/main/kotlin/com/devblog/entity/User.kt`
- Create: `backend/src/main/kotlin/com/devblog/entity/Article.kt`
- Create: `backend/src/main/kotlin/com/devblog/entity/Category.kt`
- Create: `backend/src/main/kotlin/com/devblog/entity/Tag.kt`
- Create: `backend/src/main/kotlin/com/devblog/entity/Subscriber.kt`
- Create: `backend/src/main/kotlin/com/devblog/entity/enums/Role.kt`
- Create: `backend/src/main/kotlin/com/devblog/entity/enums/ArticleStatus.kt`

**Step 1: Create enum types**

`Role.kt`:
```kotlin
package com.devblog.entity.enums

enum class Role {
    AUTHOR, ADMIN
}
```

`ArticleStatus.kt`:
```kotlin
package com.devblog.entity.enums

enum class ArticleStatus {
    DRAFT, PUBLISHED
}
```

**Step 2: Create User entity**

```kotlin
package com.devblog.entity

import com.devblog.entity.enums.Role
import jakarta.persistence.*
import org.hibernate.annotations.CreationTimestamp
import org.hibernate.annotations.UpdateTimestamp
import java.time.LocalDateTime

@Entity
@Table(name = "users")
class User(
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    val id: Long = 0,

    @Column(nullable = false, unique = true)
    var email: String,

    @Column(nullable = false)
    var password: String,

    @Column(nullable = false, length = 100)
    var name: String,

    var avatarUrl: String? = null,

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    var role: Role = Role.AUTHOR,

    @Column(length = 100)
    var title: String? = null,

    @OneToMany(mappedBy = "author", cascade = [CascadeType.ALL])
    val articles: MutableList<Article> = mutableListOf(),

    @CreationTimestamp
    val createdAt: LocalDateTime? = null,

    @UpdateTimestamp
    val updatedAt: LocalDateTime? = null
)
```

> **Note:** Kotlin JPA entities use `class` (not `data class`) because JPA requires mutable state, proxy-friendly classes, and identity-based equals/hashCode. The `kotlin-jpa` plugin generates the required no-arg constructor. The `allOpen` block in `build.gradle.kts` makes entity classes non-final for Hibernate proxying.

**Step 3: Create Article entity**

```kotlin
package com.devblog.entity

import com.devblog.entity.enums.ArticleStatus
import jakarta.persistence.*
import org.hibernate.annotations.CreationTimestamp
import org.hibernate.annotations.UpdateTimestamp
import java.time.LocalDateTime

@Entity
@Table(name = "articles")
class Article(
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    val id: Long = 0,

    @Column(nullable = false, length = 300)
    var title: String,

    @Column(nullable = false, unique = true, length = 300)
    var slug: String,

    @Column(nullable = false, columnDefinition = "TEXT")
    var content: String,

    @Column(length = 500)
    var summary: String? = null,

    var coverImageUrl: String? = null,

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    var status: ArticleStatus = ArticleStatus.DRAFT,

    @Column(nullable = false)
    var readTimeMinutes: Int = 0,

    @Column(nullable = false)
    var viewCount: Long = 0L,

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "author_id", nullable = false)
    var author: User,

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id", nullable = false)
    var category: Category,

    @ManyToMany
    @JoinTable(
        name = "article_tags",
        joinColumns = [JoinColumn(name = "article_id")],
        inverseJoinColumns = [JoinColumn(name = "tag_id")]
    )
    val tags: MutableSet<Tag> = mutableSetOf(),

    var publishedAt: LocalDateTime? = null,

    @CreationTimestamp
    val createdAt: LocalDateTime? = null,

    @UpdateTimestamp
    val updatedAt: LocalDateTime? = null
)
```

**Step 4: Create Category, Tag, Subscriber entities**

`Category.kt`:
```kotlin
package com.devblog.entity

import jakarta.persistence.*

@Entity
@Table(name = "categories")
class Category(
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    val id: Long = 0,

    @Column(nullable = false, unique = true, length = 50)
    var name: String,

    @Column(nullable = false, unique = true, length = 50)
    var slug: String,

    @Column(length = 200)
    var description: String? = null
)
```

`Tag.kt`:
```kotlin
package com.devblog.entity

import jakarta.persistence.*

@Entity
@Table(name = "tags")
class Tag(
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    val id: Long = 0,

    @Column(nullable = false, unique = true, length = 50)
    var name: String,

    @Column(nullable = false, unique = true, length = 50)
    var slug: String
)
```

`Subscriber.kt`:
```kotlin
package com.devblog.entity

import jakarta.persistence.*
import org.hibernate.annotations.CreationTimestamp
import java.time.LocalDateTime

@Entity
@Table(name = "subscribers")
class Subscriber(
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    val id: Long = 0,

    @Column(nullable = false, unique = true)
    var email: String,

    @CreationTimestamp
    val subscribedAt: LocalDateTime? = null,

    @Column(nullable = false)
    var isActive: Boolean = true
)
```

**Step 5: Commit**

```bash
git add backend/src/
git commit -m "feat: create Kotlin JPA entities for User, Article, Category, Tag, Subscriber"
```

---

### Task 5: Create Repositories

**Files:**
- Create: `backend/src/main/kotlin/com/devblog/repository/UserRepository.kt`
- Create: `backend/src/main/kotlin/com/devblog/repository/ArticleRepository.kt`
- Create: `backend/src/main/kotlin/com/devblog/repository/CategoryRepository.kt`
- Create: `backend/src/main/kotlin/com/devblog/repository/TagRepository.kt`
- Create: `backend/src/main/kotlin/com/devblog/repository/SubscriberRepository.kt`

**Step 1: Create all repositories**

`ArticleRepository.kt` (most complex):
```kotlin
package com.devblog.repository

import com.devblog.entity.Article
import com.devblog.entity.enums.ArticleStatus
import org.springframework.data.domain.Page
import org.springframework.data.domain.Pageable
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.Query
import org.springframework.data.repository.query.Param

interface ArticleRepository : JpaRepository<Article, Long> {

    fun findBySlug(slug: String): Article?

    fun findByStatus(status: ArticleStatus, pageable: Pageable): Page<Article>

    fun findByStatusAndCategorySlug(status: ArticleStatus, categorySlug: String, pageable: Pageable): Page<Article>

    fun findByAuthorId(authorId: Long, pageable: Pageable): Page<Article>

    fun findByAuthorIdAndStatus(authorId: Long, status: ArticleStatus, pageable: Pageable): Page<Article>

    @Query(
        "SELECT a FROM Article a WHERE a.status = :status AND " +
        "(LOWER(a.title) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
        "LOWER(a.content) LIKE LOWER(CONCAT('%', :keyword, '%')))"
    )
    fun searchByKeyword(
        @Param("status") status: ArticleStatus,
        @Param("keyword") keyword: String,
        pageable: Pageable
    ): Page<Article>
}
```

> **Note:** Kotlin Spring Data repositories return nullable types naturally — `findBySlug` returns `Article?` instead of `Optional<Article>`. This is idiomatic Kotlin and avoids `Optional` wrapper usage entirely.

`UserRepository.kt`:
```kotlin
package com.devblog.repository

import com.devblog.entity.User
import org.springframework.data.jpa.repository.JpaRepository

interface UserRepository : JpaRepository<User, Long> {
    fun findByEmail(email: String): User?
    fun existsByEmail(email: String): Boolean
}
```

`CategoryRepository.kt`:
```kotlin
package com.devblog.repository

import com.devblog.entity.Category
import org.springframework.data.jpa.repository.JpaRepository

interface CategoryRepository : JpaRepository<Category, Long> {
    fun findBySlug(slug: String): Category?
}
```

`TagRepository.kt`:
```kotlin
package com.devblog.repository

import com.devblog.entity.Tag
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.Query

interface TagRepository : JpaRepository<Tag, Long> {
    fun findByName(name: String): Tag?
    fun findBySlug(slug: String): Tag?

    @Query(
        value = "SELECT t.* FROM tags t " +
                "JOIN article_tags at ON t.id = at.tag_id " +
                "GROUP BY t.id ORDER BY COUNT(at.article_id) DESC LIMIT 10",
        nativeQuery = true
    )
    fun findTrendingTags(): List<Tag>
}
```

`SubscriberRepository.kt`:
```kotlin
package com.devblog.repository

import com.devblog.entity.Subscriber
import org.springframework.data.jpa.repository.JpaRepository

interface SubscriberRepository : JpaRepository<Subscriber, Long> {
    fun existsByEmail(email: String): Boolean
}
```

**Step 2: Commit**

```bash
git add backend/src/
git commit -m "feat: create Spring Data JPA repositories"
```

---

## Phase 3: Backend - Security & Auth

### Task 6: JWT & Security Configuration

**Files:**
- Create: `backend/src/main/kotlin/com/devblog/security/JwtProvider.kt`
- Create: `backend/src/main/kotlin/com/devblog/security/JwtAuthenticationFilter.kt`
- Create: `backend/src/main/kotlin/com/devblog/security/CustomUserDetailsService.kt`
- Create: `backend/src/main/kotlin/com/devblog/config/SecurityConfig.kt`

**Step 1: Create JwtProvider**

```kotlin
package com.devblog.security

import io.jsonwebtoken.JwtException
import io.jsonwebtoken.Jwts
import io.jsonwebtoken.security.Keys
import org.springframework.beans.factory.annotation.Value
import org.springframework.stereotype.Component
import java.nio.charset.StandardCharsets
import java.util.*
import javax.crypto.SecretKey

@Component
class JwtProvider(
    @Value("\${jwt.secret}") secret: String,
    @Value("\${jwt.access-expiration}") private val accessExpiration: Long,
    @Value("\${jwt.refresh-expiration}") private val refreshExpiration: Long
) {
    private val key: SecretKey = Keys.hmacShaKeyFor(secret.toByteArray(StandardCharsets.UTF_8))

    fun generateAccessToken(email: String, role: String): String =
        Jwts.builder()
            .subject(email)
            .claim("role", role)
            .issuedAt(Date())
            .expiration(Date(System.currentTimeMillis() + accessExpiration))
            .signWith(key)
            .compact()

    fun generateRefreshToken(email: String): String =
        Jwts.builder()
            .subject(email)
            .issuedAt(Date())
            .expiration(Date(System.currentTimeMillis() + refreshExpiration))
            .signWith(key)
            .compact()

    fun getEmailFromToken(token: String): String =
        Jwts.parser().verifyWith(key).build()
            .parseSignedClaims(token).payload.subject

    fun validateToken(token: String): Boolean =
        try {
            Jwts.parser().verifyWith(key).build().parseSignedClaims(token)
            true
        } catch (e: JwtException) {
            false
        } catch (e: IllegalArgumentException) {
            false
        }
}
```

**Step 2: Create CustomUserDetailsService**

```kotlin
package com.devblog.security

import com.devblog.repository.UserRepository
import org.springframework.security.core.authority.SimpleGrantedAuthority
import org.springframework.security.core.userdetails.UserDetails
import org.springframework.security.core.userdetails.UserDetailsService
import org.springframework.security.core.userdetails.UsernameNotFoundException
import org.springframework.stereotype.Service

@Service
class CustomUserDetailsService(
    private val userRepository: UserRepository
) : UserDetailsService {

    override fun loadUserByUsername(email: String): UserDetails {
        val user = userRepository.findByEmail(email)
            ?: throw UsernameNotFoundException("User not found: $email")

        return org.springframework.security.core.userdetails.User.builder()
            .username(user.email)
            .password(user.password)
            .authorities(SimpleGrantedAuthority("ROLE_${user.role.name}"))
            .build()
    }
}
```

**Step 3: Create JwtAuthenticationFilter**

```kotlin
package com.devblog.security

import jakarta.servlet.FilterChain
import jakarta.servlet.http.HttpServletRequest
import jakarta.servlet.http.HttpServletResponse
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken
import org.springframework.security.core.context.SecurityContextHolder
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource
import org.springframework.stereotype.Component
import org.springframework.web.filter.OncePerRequestFilter

@Component
class JwtAuthenticationFilter(
    private val jwtProvider: JwtProvider,
    private val userDetailsService: CustomUserDetailsService
) : OncePerRequestFilter() {

    override fun doFilterInternal(
        request: HttpServletRequest,
        response: HttpServletResponse,
        filterChain: FilterChain
    ) {
        val token = extractToken(request)

        if (!token.isNullOrBlank() && jwtProvider.validateToken(token)) {
            val email = jwtProvider.getEmailFromToken(token)
            val userDetails = userDetailsService.loadUserByUsername(email)

            val authentication = UsernamePasswordAuthenticationToken(
                userDetails, null, userDetails.authorities
            ).apply {
                details = WebAuthenticationDetailsSource().buildDetails(request)
            }

            SecurityContextHolder.getContext().authentication = authentication
        }

        filterChain.doFilter(request, response)
    }

    private fun extractToken(request: HttpServletRequest): String? {
        val bearerToken = request.getHeader("Authorization")
        return if (!bearerToken.isNullOrBlank() && bearerToken.startsWith("Bearer ")) {
            bearerToken.substring(7)
        } else null
    }
}
```

> **Note:** Kotlin's scope function `apply` and null-safe `isNullOrBlank()` make the filter code more concise than the Java equivalent. No Lombok needed — Kotlin's primary constructors handle constructor injection naturally.

**Step 4: Create SecurityConfig**

```kotlin
package com.devblog.config

import com.devblog.security.JwtAuthenticationFilter
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.http.HttpMethod
import org.springframework.security.authentication.AuthenticationManager
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration
import org.springframework.security.config.annotation.web.builders.HttpSecurity
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity
import org.springframework.security.config.http.SessionCreationPolicy
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder
import org.springframework.security.crypto.password.PasswordEncoder
import org.springframework.security.web.SecurityFilterChain
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter
import org.springframework.web.cors.CorsConfiguration
import org.springframework.web.cors.CorsConfigurationSource
import org.springframework.web.cors.UrlBasedCorsConfigurationSource

@Configuration
@EnableWebSecurity
class SecurityConfig(
    private val jwtAuthenticationFilter: JwtAuthenticationFilter
) {

    @Bean
    fun securityFilterChain(http: HttpSecurity): SecurityFilterChain {
        http
            .cors { it.configurationSource(corsConfigurationSource()) }
            .csrf { it.disable() }
            .sessionManagement { it.sessionCreationPolicy(SessionCreationPolicy.STATELESS) }
            .authorizeHttpRequests { auth ->
                auth
                    .requestMatchers("/api/auth/**").permitAll()
                    .requestMatchers(HttpMethod.GET, "/api/articles/**").permitAll()
                    .requestMatchers(HttpMethod.GET, "/api/categories/**").permitAll()
                    .requestMatchers(HttpMethod.GET, "/api/tags/**").permitAll()
                    .requestMatchers(HttpMethod.POST, "/api/subscribers").permitAll()
                    .requestMatchers("/api/admin/**").hasRole("ADMIN")
                    .anyRequest().authenticated()
            }
            .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter::class.java)

        return http.build()
    }

    @Bean
    fun corsConfigurationSource(): CorsConfigurationSource {
        val configuration = CorsConfiguration().apply {
            allowedOrigins = listOf("http://localhost:3000")
            allowedMethods = listOf("GET", "POST", "PUT", "DELETE", "OPTIONS")
            allowedHeaders = listOf("*")
            allowCredentials = true
        }
        return UrlBasedCorsConfigurationSource().apply {
            registerCorsConfiguration("/**", configuration)
        }
    }

    @Bean
    fun passwordEncoder(): PasswordEncoder = BCryptPasswordEncoder()

    @Bean
    fun authenticationManager(config: AuthenticationConfiguration): AuthenticationManager =
        config.authenticationManager
}
```

**Step 5: Commit**

```bash
git add backend/src/
git commit -m "feat: add JWT authentication and Spring Security configuration"
```

---

## Phase 4: Backend - DTOs & Services

### Task 7: Create DTOs

**Files:**
- Create: `backend/src/main/kotlin/com/devblog/dto/request/SignupRequest.kt`
- Create: `backend/src/main/kotlin/com/devblog/dto/request/LoginRequest.kt`
- Create: `backend/src/main/kotlin/com/devblog/dto/request/ArticleRequest.kt`
- Create: `backend/src/main/kotlin/com/devblog/dto/request/SubscribeRequest.kt`
- Create: `backend/src/main/kotlin/com/devblog/dto/response/AuthResponse.kt`
- Create: `backend/src/main/kotlin/com/devblog/dto/response/ArticleResponse.kt`
- Create: `backend/src/main/kotlin/com/devblog/dto/response/ArticleListResponse.kt`
- Create: `backend/src/main/kotlin/com/devblog/dto/response/CategoryResponse.kt`
- Create: `backend/src/main/kotlin/com/devblog/dto/response/TagResponse.kt`
- Create: `backend/src/main/kotlin/com/devblog/dto/response/UserResponse.kt`
- Create: `backend/src/main/kotlin/com/devblog/dto/response/ErrorResponse.kt`

**Step 1: Create all request DTOs**

```kotlin
// SignupRequest.kt
package com.devblog.dto.request

import jakarta.validation.constraints.Email
import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.Size

data class SignupRequest(
    @field:NotBlank val name: String,
    @field:NotBlank @field:Email val email: String,
    @field:NotBlank @field:Size(min = 8) val password: String
)

// LoginRequest.kt
package com.devblog.dto.request

import jakarta.validation.constraints.Email
import jakarta.validation.constraints.NotBlank

data class LoginRequest(
    @field:NotBlank @field:Email val email: String,
    @field:NotBlank val password: String
)

// ArticleRequest.kt
package com.devblog.dto.request

import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.NotNull

data class ArticleRequest(
    @field:NotBlank val title: String,
    @field:NotBlank val content: String,
    val summary: String? = null,
    val coverImageUrl: String? = null,
    @field:NotNull val categoryId: Long,
    val tags: List<String> = emptyList()
)

// SubscribeRequest.kt
package com.devblog.dto.request

import jakarta.validation.constraints.Email
import jakarta.validation.constraints.NotBlank

data class SubscribeRequest(
    @field:NotBlank @field:Email val email: String
)
```

> **Note:** Kotlin `data class` is perfect for DTOs — you get `copy()`, `equals()`, `hashCode()`, `toString()` for free. Use `@field:` target for Jakarta Validation annotations because Kotlin constructor parameters are not automatically Java fields.

**Step 2: Create all response DTOs**

```kotlin
// UserResponse.kt
package com.devblog.dto.response

data class UserResponse(
    val id: Long,
    val name: String,
    val email: String,
    val avatarUrl: String?,
    val role: String,
    val title: String?
)

// AuthResponse.kt
package com.devblog.dto.response

data class AuthResponse(
    val accessToken: String,
    val refreshToken: String,
    val user: UserResponse
)

// CategoryResponse.kt
package com.devblog.dto.response

data class CategoryResponse(
    val id: Long,
    val name: String,
    val slug: String,
    val description: String?
)

// TagResponse.kt
package com.devblog.dto.response

data class TagResponse(
    val id: Long,
    val name: String,
    val slug: String
)

// ArticleResponse.kt
package com.devblog.dto.response

import java.time.LocalDateTime

data class ArticleResponse(
    val id: Long,
    val title: String,
    val slug: String,
    val content: String,
    val summary: String?,
    val coverImageUrl: String?,
    val status: String,
    val readTimeMinutes: Int,
    val viewCount: Long,
    val author: UserResponse,
    val category: CategoryResponse,
    val tags: List<TagResponse>,
    val publishedAt: LocalDateTime?,
    val createdAt: LocalDateTime?
)

// ArticleListResponse.kt
package com.devblog.dto.response

data class ArticleListResponse(
    val content: List<ArticleResponse>,
    val page: Int,
    val size: Int,
    val totalElements: Long,
    val totalPages: Int,
    val hasNext: Boolean
)

// ErrorResponse.kt
package com.devblog.dto.response

data class ErrorResponse(
    val status: Int,
    val message: String
)
```

**Step 3: Commit**

```bash
git add backend/src/
git commit -m "feat: create Kotlin data class request/response DTOs"
```

---

### Task 8: Create Services

**Files:**
- Create: `backend/src/main/kotlin/com/devblog/service/AuthService.kt`
- Create: `backend/src/main/kotlin/com/devblog/service/ArticleService.kt`
- Create: `backend/src/main/kotlin/com/devblog/service/CategoryService.kt`
- Create: `backend/src/main/kotlin/com/devblog/service/TagService.kt`
- Create: `backend/src/main/kotlin/com/devblog/service/SubscriberService.kt`
- Create: `backend/src/main/kotlin/com/devblog/service/ImageService.kt`

**Step 1: Create AuthService**

```kotlin
package com.devblog.service

import com.devblog.dto.request.LoginRequest
import com.devblog.dto.request.SignupRequest
import com.devblog.dto.response.AuthResponse
import com.devblog.dto.response.UserResponse
import com.devblog.entity.User
import com.devblog.repository.UserRepository
import com.devblog.security.JwtProvider
import org.springframework.security.authentication.AuthenticationManager
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken
import org.springframework.security.crypto.password.PasswordEncoder
import org.springframework.stereotype.Service

@Service
class AuthService(
    private val userRepository: UserRepository,
    private val passwordEncoder: PasswordEncoder,
    private val jwtProvider: JwtProvider,
    private val authenticationManager: AuthenticationManager
) {

    fun signup(request: SignupRequest): AuthResponse {
        check(!userRepository.existsByEmail(request.email)) { "Email already registered" }

        val user = User(
            email = request.email,
            password = passwordEncoder.encode(request.password),
            name = request.name
        )
        userRepository.save(user)

        return generateAuthResponse(user)
    }

    fun login(request: LoginRequest): AuthResponse {
        authenticationManager.authenticate(
            UsernamePasswordAuthenticationToken(request.email, request.password)
        )
        val user = userRepository.findByEmail(request.email)
            ?: throw IllegalArgumentException("User not found")

        return generateAuthResponse(user)
    }

    fun refresh(refreshToken: String): AuthResponse {
        check(jwtProvider.validateToken(refreshToken)) { "Invalid refresh token" }

        val email = jwtProvider.getEmailFromToken(refreshToken)
        val user = userRepository.findByEmail(email)
            ?: throw IllegalArgumentException("User not found")

        return generateAuthResponse(user)
    }

    private fun generateAuthResponse(user: User): AuthResponse {
        val accessToken = jwtProvider.generateAccessToken(user.email, user.role.name)
        val refreshToken = jwtProvider.generateRefreshToken(user.email)

        return AuthResponse(
            accessToken = accessToken,
            refreshToken = refreshToken,
            user = user.toResponse()
        )
    }

    private fun User.toResponse() = UserResponse(
        id = id,
        name = name,
        email = email,
        avatarUrl = avatarUrl,
        role = role.name,
        title = title
    )
}
```

**Step 2: Create ArticleService**

```kotlin
package com.devblog.service

import com.devblog.dto.request.ArticleRequest
import com.devblog.dto.response.*
import com.devblog.entity.Article
import com.devblog.entity.Tag
import com.devblog.entity.enums.ArticleStatus
import com.devblog.repository.*
import org.springframework.data.domain.Page
import org.springframework.data.domain.PageRequest
import org.springframework.data.domain.Sort
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.time.LocalDateTime

@Service
@Transactional
class ArticleService(
    private val articleRepository: ArticleRepository,
    private val categoryRepository: CategoryRepository,
    private val tagRepository: TagRepository,
    private val userRepository: UserRepository
) {

    fun create(request: ArticleRequest, authorEmail: String): ArticleResponse {
        val author = userRepository.findByEmail(authorEmail)
            ?: throw IllegalArgumentException("Author not found")
        val category = categoryRepository.findById(request.categoryId)
            .orElseThrow { IllegalArgumentException("Category not found") }

        val article = Article(
            title = request.title,
            slug = slugify(request.title),
            content = request.content,
            summary = request.summary,
            coverImageUrl = request.coverImageUrl,
            readTimeMinutes = calculateReadTime(request.content),
            author = author,
            category = category
        )

        request.tags.forEach { tagName ->
            val tag = tagRepository.findByName(tagName) ?: tagRepository.save(
                Tag(name = tagName, slug = slugify(tagName))
            )
            article.tags.add(tag)
        }

        return articleRepository.save(article).toResponse()
    }

    fun publish(id: Long, authorEmail: String): ArticleResponse {
        val article = articleRepository.findById(id)
            .orElseThrow { IllegalArgumentException("Article not found") }
        check(article.author.email == authorEmail) { "Not authorized" }

        article.status = ArticleStatus.PUBLISHED
        article.publishedAt = LocalDateTime.now()
        return articleRepository.save(article).toResponse()
    }

    @Transactional(readOnly = true)
    fun getBySlug(slug: String): ArticleResponse {
        val article = articleRepository.findBySlug(slug)
            ?: throw IllegalArgumentException("Article not found")
        article.viewCount++
        articleRepository.save(article)
        return article.toResponse()
    }

    @Transactional(readOnly = true)
    fun getPublished(page: Int, size: Int, sort: String): ArticleListResponse {
        val pageable = PageRequest.of(page, size, parseSort(sort))
        val articles = articleRepository.findByStatus(ArticleStatus.PUBLISHED, pageable)
        return articles.toListResponse()
    }

    @Transactional(readOnly = true)
    fun getByCategory(categorySlug: String, page: Int, size: Int): ArticleListResponse {
        val pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "publishedAt"))
        val articles = articleRepository.findByStatusAndCategorySlug(
            ArticleStatus.PUBLISHED, categorySlug, pageable
        )
        return articles.toListResponse()
    }

    @Transactional(readOnly = true)
    fun getByAuthor(authorId: Long, status: ArticleStatus?, page: Int, size: Int): ArticleListResponse {
        val pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"))
        val articles = if (status != null) {
            articleRepository.findByAuthorIdAndStatus(authorId, status, pageable)
        } else {
            articleRepository.findByAuthorId(authorId, pageable)
        }
        return articles.toListResponse()
    }

    @Transactional(readOnly = true)
    fun search(keyword: String, page: Int, size: Int): ArticleListResponse {
        val pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "publishedAt"))
        val articles = articleRepository.searchByKeyword(ArticleStatus.PUBLISHED, keyword, pageable)
        return articles.toListResponse()
    }

    fun update(id: Long, request: ArticleRequest, authorEmail: String): ArticleResponse {
        val article = articleRepository.findById(id)
            .orElseThrow { IllegalArgumentException("Article not found") }
        check(article.author.email == authorEmail) { "Not authorized" }

        val category = categoryRepository.findById(request.categoryId)
            .orElseThrow { IllegalArgumentException("Category not found") }

        article.apply {
            title = request.title
            slug = slugify(request.title)
            content = request.content
            summary = request.summary
            coverImageUrl = request.coverImageUrl
            readTimeMinutes = calculateReadTime(request.content)
            this.category = category
        }

        article.tags.clear()
        request.tags.forEach { tagName ->
            val tag = tagRepository.findByName(tagName) ?: tagRepository.save(
                Tag(name = tagName, slug = slugify(tagName))
            )
            article.tags.add(tag)
        }

        return articleRepository.save(article).toResponse()
    }

    fun delete(id: Long, authorEmail: String) {
        val article = articleRepository.findById(id)
            .orElseThrow { IllegalArgumentException("Article not found") }
        check(article.author.email == authorEmail) { "Not authorized" }
        articleRepository.delete(article)
    }

    private fun slugify(text: String): String =
        text.lowercase()
            .replace(Regex("[^a-z0-9\\s-]"), "")
            .replace(Regex("[\\s]+"), "-")
            .trim('-')

    private fun calculateReadTime(content: String): Int =
        maxOf(1, content.split(Regex("\\s+")).size / 200)

    private fun parseSort(sort: String): Sort = when (sort) {
        "popular" -> Sort.by(Sort.Direction.DESC, "viewCount")
        else -> Sort.by(Sort.Direction.DESC, "publishedAt")
    }

    private fun Article.toResponse() = ArticleResponse(
        id = id,
        title = title,
        slug = slug,
        content = content,
        summary = summary,
        coverImageUrl = coverImageUrl,
        status = status.name,
        readTimeMinutes = readTimeMinutes,
        viewCount = viewCount,
        author = UserResponse(
            id = author.id, name = author.name, email = author.email,
            avatarUrl = author.avatarUrl, role = author.role.name, title = author.title
        ),
        category = CategoryResponse(
            id = category.id, name = category.name,
            slug = category.slug, description = category.description
        ),
        tags = tags.map { TagResponse(id = it.id, name = it.name, slug = it.slug) },
        publishedAt = publishedAt,
        createdAt = createdAt
    )

    private fun Page<Article>.toListResponse() = ArticleListResponse(
        content = content.map { it.toResponse() },
        page = number,
        size = size,
        totalElements = totalElements,
        totalPages = totalPages,
        hasNext = hasNext()
    )
}
```

> **Note:** Kotlin extension functions (`Article.toResponse()`, `Page<Article>.toListResponse()`) replace Java's static mapper methods. They keep conversion logic close to where it's used while maintaining clean service method signatures.

**Step 3: Create remaining services**

`CategoryService.kt`:
```kotlin
package com.devblog.service

import com.devblog.dto.response.CategoryResponse
import com.devblog.repository.CategoryRepository
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional

@Service
@Transactional(readOnly = true)
class CategoryService(private val categoryRepository: CategoryRepository) {

    fun getAll(): List<CategoryResponse> =
        categoryRepository.findAll().map {
            CategoryResponse(id = it.id, name = it.name, slug = it.slug, description = it.description)
        }

    fun getBySlug(slug: String): CategoryResponse {
        val category = categoryRepository.findBySlug(slug)
            ?: throw IllegalArgumentException("Category not found")
        return CategoryResponse(
            id = category.id, name = category.name,
            slug = category.slug, description = category.description
        )
    }
}
```

`TagService.kt`:
```kotlin
package com.devblog.service

import com.devblog.dto.response.TagResponse
import com.devblog.repository.TagRepository
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional

@Service
@Transactional(readOnly = true)
class TagService(private val tagRepository: TagRepository) {

    fun getAll(): List<TagResponse> =
        tagRepository.findAll().map { TagResponse(id = it.id, name = it.name, slug = it.slug) }

    fun getTrending(): List<TagResponse> =
        tagRepository.findTrendingTags().map { TagResponse(id = it.id, name = it.name, slug = it.slug) }
}
```

`SubscriberService.kt`:
```kotlin
package com.devblog.service

import com.devblog.dto.request.SubscribeRequest
import com.devblog.entity.Subscriber
import com.devblog.repository.SubscriberRepository
import org.springframework.stereotype.Service

@Service
class SubscriberService(private val subscriberRepository: SubscriberRepository) {

    fun subscribe(request: SubscribeRequest) {
        check(!subscriberRepository.existsByEmail(request.email)) { "Already subscribed" }
        subscriberRepository.save(Subscriber(email = request.email))
    }
}
```

`ImageService.kt`:
```kotlin
package com.devblog.service

import org.springframework.beans.factory.annotation.Value
import org.springframework.stereotype.Service
import org.springframework.web.multipart.MultipartFile
import java.nio.file.Files
import java.nio.file.Path
import java.nio.file.Paths
import java.util.*

@Service
class ImageService(
    @Value("\${app.upload-dir:uploads}") private val uploadDir: String
) {

    fun upload(file: MultipartFile): String {
        val dir: Path = Paths.get(uploadDir)
        if (!Files.exists(dir)) Files.createDirectories(dir)

        val extension = file.originalFilename?.substringAfterLast('.', "png") ?: "png"
        val filename = "${UUID.randomUUID()}.$extension"
        val target = dir.resolve(filename)
        file.transferTo(target)

        return "/api/images/$filename"
    }

    fun getImagePath(filename: String): Path =
        Paths.get(uploadDir).resolve(filename)
}
```

**Step 4: Commit**

```bash
git add backend/src/
git commit -m "feat: implement Kotlin service layer (Auth, Article, Category, Tag, Subscriber, Image)"
```

---

## Phase 5: Backend - Controllers & Error Handling

### Task 9: Create REST Controllers

**Files:**
- Create: `backend/src/main/kotlin/com/devblog/controller/AuthController.kt`
- Create: `backend/src/main/kotlin/com/devblog/controller/ArticleController.kt`
- Create: `backend/src/main/kotlin/com/devblog/controller/CategoryController.kt`
- Create: `backend/src/main/kotlin/com/devblog/controller/TagController.kt`
- Create: `backend/src/main/kotlin/com/devblog/controller/SubscriberController.kt`
- Create: `backend/src/main/kotlin/com/devblog/controller/ImageController.kt`
- Create: `backend/src/main/kotlin/com/devblog/controller/AdminController.kt`
- Create: `backend/src/main/kotlin/com/devblog/exception/GlobalExceptionHandler.kt`
- Create: `backend/src/main/kotlin/com/devblog/exception/ResourceNotFoundException.kt`
- Create: `backend/src/main/kotlin/com/devblog/exception/DuplicateResourceException.kt`

**Step 1: Create custom exceptions**

```kotlin
// ResourceNotFoundException.kt
package com.devblog.exception

class ResourceNotFoundException(message: String) : RuntimeException(message)

// DuplicateResourceException.kt
package com.devblog.exception

class DuplicateResourceException(message: String) : RuntimeException(message)
```

**Step 2: Create GlobalExceptionHandler**

```kotlin
package com.devblog.exception

import com.devblog.dto.response.ErrorResponse
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.MethodArgumentNotValidException
import org.springframework.web.bind.annotation.ExceptionHandler
import org.springframework.web.bind.annotation.RestControllerAdvice

@RestControllerAdvice
class GlobalExceptionHandler {

    @ExceptionHandler(ResourceNotFoundException::class)
    fun handleNotFound(ex: ResourceNotFoundException): ResponseEntity<ErrorResponse> =
        ResponseEntity.status(404).body(ErrorResponse(404, ex.message ?: "Not found"))

    @ExceptionHandler(DuplicateResourceException::class)
    fun handleDuplicate(ex: DuplicateResourceException): ResponseEntity<ErrorResponse> =
        ResponseEntity.status(409).body(ErrorResponse(409, ex.message ?: "Duplicate"))

    @ExceptionHandler(IllegalArgumentException::class, IllegalStateException::class)
    fun handleBadRequest(ex: RuntimeException): ResponseEntity<ErrorResponse> =
        ResponseEntity.status(400).body(ErrorResponse(400, ex.message ?: "Bad request"))

    @ExceptionHandler(MethodArgumentNotValidException::class)
    fun handleValidation(ex: MethodArgumentNotValidException): ResponseEntity<ErrorResponse> {
        val message = ex.bindingResult.fieldErrors.joinToString(", ") {
            "${it.field}: ${it.defaultMessage}"
        }
        return ResponseEntity.status(400).body(ErrorResponse(400, message))
    }
}
```

**Step 3: Create AuthController**

```kotlin
package com.devblog.controller

import com.devblog.dto.request.LoginRequest
import com.devblog.dto.request.SignupRequest
import com.devblog.dto.response.AuthResponse
import com.devblog.service.AuthService
import jakarta.validation.Valid
import org.springframework.http.HttpStatus
import org.springframework.web.bind.annotation.*

@RestController
@RequestMapping("/api/auth")
class AuthController(private val authService: AuthService) {

    @PostMapping("/signup")
    @ResponseStatus(HttpStatus.CREATED)
    fun signup(@Valid @RequestBody request: SignupRequest): AuthResponse =
        authService.signup(request)

    @PostMapping("/login")
    fun login(@Valid @RequestBody request: LoginRequest): AuthResponse =
        authService.login(request)

    @PostMapping("/refresh")
    fun refresh(@RequestBody body: Map<String, String>): AuthResponse =
        authService.refresh(body["refreshToken"] ?: throw IllegalArgumentException("Missing refresh token"))
}
```

**Step 4: Create ArticleController**

```kotlin
package com.devblog.controller

import com.devblog.dto.request.ArticleRequest
import com.devblog.dto.response.ArticleListResponse
import com.devblog.dto.response.ArticleResponse
import com.devblog.entity.enums.ArticleStatus
import com.devblog.service.ArticleService
import jakarta.validation.Valid
import org.springframework.http.HttpStatus
import org.springframework.security.core.annotation.AuthenticationPrincipal
import org.springframework.security.core.userdetails.UserDetails
import org.springframework.web.bind.annotation.*

@RestController
@RequestMapping("/api/articles")
class ArticleController(private val articleService: ArticleService) {

    @GetMapping
    fun getPublished(
        @RequestParam(defaultValue = "0") page: Int,
        @RequestParam(defaultValue = "10") size: Int,
        @RequestParam(defaultValue = "latest") sort: String
    ): ArticleListResponse = articleService.getPublished(page, size, sort)

    @GetMapping("/{slug}")
    fun getBySlug(@PathVariable slug: String): ArticleResponse =
        articleService.getBySlug(slug)

    @GetMapping("/search")
    fun search(
        @RequestParam q: String,
        @RequestParam(defaultValue = "0") page: Int,
        @RequestParam(defaultValue = "10") size: Int
    ): ArticleListResponse = articleService.search(q, page, size)

    @GetMapping("/category/{categorySlug}")
    fun getByCategory(
        @PathVariable categorySlug: String,
        @RequestParam(defaultValue = "0") page: Int,
        @RequestParam(defaultValue = "10") size: Int
    ): ArticleListResponse = articleService.getByCategory(categorySlug, page, size)

    @GetMapping("/author/{authorId}")
    fun getByAuthor(
        @PathVariable authorId: Long,
        @RequestParam(required = false) status: ArticleStatus?,
        @RequestParam(defaultValue = "0") page: Int,
        @RequestParam(defaultValue = "10") size: Int
    ): ArticleListResponse = articleService.getByAuthor(authorId, status, page, size)

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    fun create(
        @Valid @RequestBody request: ArticleRequest,
        @AuthenticationPrincipal user: UserDetails
    ): ArticleResponse = articleService.create(request, user.username)

    @PutMapping("/{id}")
    fun update(
        @PathVariable id: Long,
        @Valid @RequestBody request: ArticleRequest,
        @AuthenticationPrincipal user: UserDetails
    ): ArticleResponse = articleService.update(id, request, user.username)

    @PutMapping("/{id}/publish")
    fun publish(
        @PathVariable id: Long,
        @AuthenticationPrincipal user: UserDetails
    ): ArticleResponse = articleService.publish(id, user.username)

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    fun delete(
        @PathVariable id: Long,
        @AuthenticationPrincipal user: UserDetails
    ) = articleService.delete(id, user.username)
}
```

**Step 5: Create remaining controllers**

`CategoryController.kt`:
```kotlin
package com.devblog.controller

import com.devblog.dto.response.CategoryResponse
import com.devblog.service.CategoryService
import org.springframework.web.bind.annotation.*

@RestController
@RequestMapping("/api/categories")
class CategoryController(private val categoryService: CategoryService) {

    @GetMapping
    fun getAll(): List<CategoryResponse> = categoryService.getAll()

    @GetMapping("/{slug}")
    fun getBySlug(@PathVariable slug: String): CategoryResponse = categoryService.getBySlug(slug)
}
```

`TagController.kt`:
```kotlin
package com.devblog.controller

import com.devblog.dto.response.TagResponse
import com.devblog.service.TagService
import org.springframework.web.bind.annotation.*

@RestController
@RequestMapping("/api/tags")
class TagController(private val tagService: TagService) {

    @GetMapping
    fun getAll(): List<TagResponse> = tagService.getAll()

    @GetMapping("/trending")
    fun getTrending(): List<TagResponse> = tagService.getTrending()
}
```

`SubscriberController.kt`:
```kotlin
package com.devblog.controller

import com.devblog.dto.request.SubscribeRequest
import com.devblog.service.SubscriberService
import jakarta.validation.Valid
import org.springframework.http.HttpStatus
import org.springframework.web.bind.annotation.*

@RestController
@RequestMapping("/api/subscribers")
class SubscriberController(private val subscriberService: SubscriberService) {

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    fun subscribe(@Valid @RequestBody request: SubscribeRequest) =
        subscriberService.subscribe(request)
}
```

`ImageController.kt`:
```kotlin
package com.devblog.controller

import com.devblog.service.ImageService
import org.springframework.core.io.UrlResource
import org.springframework.http.MediaType
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.*
import org.springframework.web.multipart.MultipartFile

@RestController
@RequestMapping("/api/images")
class ImageController(private val imageService: ImageService) {

    @PostMapping
    fun upload(@RequestParam("file") file: MultipartFile): Map<String, String> =
        mapOf("url" to imageService.upload(file))

    @GetMapping("/{filename}")
    fun get(@PathVariable filename: String): ResponseEntity<UrlResource> {
        val resource = UrlResource(imageService.getImagePath(filename).toUri())
        return ResponseEntity.ok()
            .contentType(MediaType.IMAGE_PNG)
            .body(resource)
    }
}
```

**Step 6: Commit**

```bash
git add backend/src/
git commit -m "feat: create Kotlin REST controllers and global error handling"
```

---

### Task 10: Database Seed Data

**Files:**
- Create: `backend/src/main/kotlin/com/devblog/config/DataInitializer.kt`

**Step 1: Create DataInitializer**

```kotlin
package com.devblog.config

import com.devblog.entity.Category
import com.devblog.entity.Tag
import com.devblog.entity.User
import com.devblog.entity.enums.Role
import com.devblog.repository.CategoryRepository
import com.devblog.repository.TagRepository
import com.devblog.repository.UserRepository
import org.springframework.boot.CommandLineRunner
import org.springframework.security.crypto.password.PasswordEncoder
import org.springframework.stereotype.Component

@Component
class DataInitializer(
    private val categoryRepository: CategoryRepository,
    private val tagRepository: TagRepository,
    private val userRepository: UserRepository,
    private val passwordEncoder: PasswordEncoder
) : CommandLineRunner {

    override fun run(vararg args: String?) {
        if (categoryRepository.count() > 0) return

        // Categories
        val categories = listOf(
            Category(name = "Engineering", slug = "engineering", description = "Software engineering articles"),
            Category(name = "Tutorials", slug = "tutorials", description = "Step-by-step guides"),
            Category(name = "Snippets", slug = "snippets", description = "Useful code snippets"),
            Category(name = "DevOps", slug = "devops", description = "Infrastructure and deployment"),
            Category(name = "Career", slug = "career", description = "Career advice and growth")
        )
        categoryRepository.saveAll(categories)

        // Tags
        val tags = listOf(
            Tag(name = "Kotlin", slug = "kotlin"),
            Tag(name = "Spring Boot", slug = "spring-boot"),
            Tag(name = "React", slug = "react"),
            Tag(name = "Next.js", slug = "nextjs"),
            Tag(name = "TypeScript", slug = "typescript"),
            Tag(name = "Docker", slug = "docker"),
            Tag(name = "PostgreSQL", slug = "postgresql"),
            Tag(name = "Kubernetes", slug = "kubernetes")
        )
        tagRepository.saveAll(tags)

        // Admin user
        if (!userRepository.existsByEmail("admin@devblog.com")) {
            userRepository.save(
                User(
                    email = "admin@devblog.com",
                    password = passwordEncoder.encode("admin1234"),
                    name = "Admin",
                    role = Role.ADMIN,
                    title = "Site Administrator"
                )
            )
        }
    }
}
```

**Step 2: Commit**

```bash
git add backend/src/
git commit -m "feat: add database seed data initializer"
```

---

## Phase 6: Frontend - Core Setup & Layout

### Task 11: Configure Providers & Shared Layout

**Files:**
- Create: `frontend/src/lib/api.ts` (Axios instance)
- Create: `frontend/src/lib/query-client.ts`
- Create: `frontend/src/providers/query-provider.tsx`
- Create: `frontend/src/stores/auth-store.ts` (Zustand)
- Modify: `frontend/src/app/layout.tsx`
- Create: `frontend/src/app/globals.css` (dark theme overrides)
- Create: `frontend/src/types/index.ts`

**Step 1: Install axios**

```bash
cd /mnt/d/dev/my-tech-blog/frontend
npm install axios
```

**Step 2: Create TypeScript types**

```typescript
// frontend/src/types/index.ts
export interface User {
  id: number;
  name: string;
  email: string;
  avatarUrl: string | null;
  role: string;
  title: string | null;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export interface ArticleResponse {
  id: number;
  title: string;
  slug: string;
  content: string;
  summary: string | null;
  coverImageUrl: string | null;
  status: string;
  readTimeMinutes: number;
  viewCount: number;
  author: User;
  category: CategoryResponse;
  tags: TagResponse[];
  publishedAt: string | null;
  createdAt: string | null;
}

export interface ArticleListResponse {
  content: ArticleResponse[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  hasNext: boolean;
}

export interface CategoryResponse {
  id: number;
  name: string;
  slug: string;
  description: string | null;
}

export interface TagResponse {
  id: number;
  name: string;
  slug: string;
}
```

**Step 3: Create API client**

```typescript
// frontend/src/lib/api.ts
import axios from "axios";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const stored = localStorage.getItem("auth-storage");
    if (stored) {
      const { state } = JSON.parse(stored);
      if (state?.accessToken) {
        config.headers.Authorization = `Bearer ${state.accessToken}`;
      }
    }
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      try {
        const stored = localStorage.getItem("auth-storage");
        if (stored) {
          const { state } = JSON.parse(stored);
          const res = await axios.post(
            `${process.env.NEXT_PUBLIC_API_URL}/auth/refresh`,
            { refreshToken: state.refreshToken }
          );
          const newState = { ...state, accessToken: res.data.accessToken };
          localStorage.setItem(
            "auth-storage",
            JSON.stringify({ state: newState })
          );
          original.headers.Authorization = `Bearer ${res.data.accessToken}`;
          return api(original);
        }
      } catch {
        localStorage.removeItem("auth-storage");
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

export default api;
```

**Step 4: Create Zustand auth store**

```typescript
// frontend/src/stores/auth-store.ts
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { AuthResponse, User } from "@/types";

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  login: (response: AuthResponse) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      login: (response: AuthResponse) =>
        set({
          user: response.user,
          accessToken: response.accessToken,
          refreshToken: response.refreshToken,
        }),
      logout: () =>
        set({ user: null, accessToken: null, refreshToken: null }),
    }),
    { name: "auth-storage" }
  )
);
```

**Step 5: Create TanStack Query provider**

```typescript
// frontend/src/lib/query-client.ts
import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      retry: 1,
    },
  },
});
```

```tsx
// frontend/src/providers/query-provider.tsx
"use client";

import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/lib/query-client";

export function QueryProvider({ children }: { children: React.ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
```

**Step 6: Update root layout with dark theme, providers, fonts**

```tsx
// frontend/src/app/layout.tsx
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { QueryProvider } from "@/providers/query-provider";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "DevBlog - Developer Blog Platform",
  description: "A modern developer blog platform built with Next.js and Spring Boot",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} bg-slate-900 text-slate-100 antialiased`}>
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
```

**Step 7: Commit**

```bash
git add frontend/src/
git commit -m "feat: configure API client, auth store, and query provider"
```

---

### Task 12: Create Shared Components

**Files:**
- Create: `frontend/src/components/layout/header.tsx`
- Create: `frontend/src/components/layout/footer.tsx`
- Create: `frontend/src/components/layout/sidebar.tsx`
- Create: `frontend/src/components/article/article-card.tsx`
- Create: `frontend/src/components/common/search-bar.tsx`
- Create: `frontend/src/components/common/category-badge.tsx`
- Create: `frontend/src/components/common/newsletter-widget.tsx`
- Create: `frontend/src/components/common/trending-topics.tsx`
- Create: `frontend/src/components/common/social-links.tsx`

Design reference: dark theme, cyan accent (#06b6d4), card layout

**Step 1: Create Header component** (Logo, Nav, SearchBar, Subscribe button)

**Step 2: Create Footer component** (Logo, Resources, Community columns)

**Step 3: Create ArticleCard component** (Category badge, read time, title, summary, author info)

**Step 4: Create sidebar widgets** (Newsletter, Trending Topics, Social Links)

**Step 5: Commit**

```bash
git add frontend/src/components/
git commit -m "feat: create shared layout and article components"
```

---

## Phase 7: Frontend - Pages

### Task 13: Main Page (Article List)

**Files:**
- Create: `frontend/src/app/page.tsx` (Server Component)
- Create: `frontend/src/app/_components/article-list.tsx` (Client Component)
- Create: `frontend/src/hooks/use-articles.ts` (TanStack Query hook)

Implementation:
- Server Component fetches initial data -> passes to Client Component
- Latest/Popular tab switching
- "Load more articles" button (useInfiniteQuery)
- Category filtering

**Step 1: Create useArticles hook with TanStack Query**

```typescript
export function useArticles(params: ArticleParams) {
  return useInfiniteQuery({
    queryKey: ["articles", params],
    queryFn: ({ pageParam = 0 }) => fetchArticles({ ...params, page: pageParam }),
    getNextPageParam: (lastPage) => lastPage.hasNext ? lastPage.page + 1 : undefined,
    initialPageParam: 0,
  });
}
```

**Step 2: Create ArticleList client component**

**Step 3: Create main page server component**

**Step 4: Commit**

```bash
git add frontend/src/
git commit -m "feat: implement main page with article list and infinite scroll"
```

---

### Task 14: Article Detail Page

**Files:**
- Create: `frontend/src/app/articles/[slug]/page.tsx`
- Create: `frontend/src/components/article/article-content.tsx`
- Create: `frontend/src/components/article/table-of-contents.tsx`
- Create: `frontend/src/components/article/code-block.tsx`
- Create: `frontend/src/components/article/share-buttons.tsx`

Implementation:
- Server Component fetches article by slug
- Markdown -> HTML rendering (react-markdown + rehype-highlight + rehype-slug)
- Auto-generate TOC from headings
- Scroll tracking to highlight active TOC item
- Code block: syntax highlighting + filename + Copy button
- Share buttons (Twitter, LinkedIn)

**Step 1: Install markdown dependencies**

```bash
npm install react-markdown remark-gfm rehype-highlight rehype-slug rehype-autolink-headings
```

**Step 2: Create CodeBlock component**

**Step 3: Create TableOfContents component**

**Step 4: Create article detail page**

**Step 5: Commit**

```bash
git add frontend/src/
git commit -m "feat: implement article detail page with markdown rendering and TOC"
```

---

### Task 15: Article Create/Edit Page

**Files:**
- Create: `frontend/src/app/(authenticated)/write/page.tsx`
- Create: `frontend/src/app/(authenticated)/write/[id]/page.tsx`
- Create: `frontend/src/components/editor/article-editor.tsx`
- Create: `frontend/src/components/editor/toolbar.tsx`
- Create: `frontend/src/components/editor/cover-image-upload.tsx`
- Create: `frontend/src/components/editor/article-sidebar.tsx`
- Create: `frontend/src/hooks/use-article-mutation.ts`

Implementation:
- Markdown editor (textarea + toolbar for markdown syntax insertion)
- Live word/character count
- Cover image upload (drag & drop)
- Category dropdown, Tags input
- Auto-calculate read time
- Save as Draft / Publish Now buttons
- Autosave (every 30s draft save, debounced)

**Step 1: Create article editor component**

**Step 2: Create toolbar and sidebar components**

**Step 3: Create mutation hooks**

```typescript
export function useCreateArticle() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: ArticleRequest) => api.post("/articles", data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["articles"] }),
  });
}
```

**Step 4: Create write page**

**Step 5: Commit**

```bash
git add frontend/src/
git commit -m "feat: implement article editor with autosave and markdown support"
```

---

### Task 16: Auth Pages

**Files:**
- Create: `frontend/src/app/(auth)/login/page.tsx`
- Create: `frontend/src/app/(auth)/signup/page.tsx`
- Create: `frontend/src/hooks/use-auth.ts`
- Create: `frontend/src/middleware.ts` (route protection)

Implementation:
- Login: email + password form, store JWT in Zustand
- Signup: name + email + password form
- Middleware: check auth for /write, /dashboard, /admin routes

**Step 1: Create auth hooks**

**Step 2: Create login/signup pages**

**Step 3: Create Next.js middleware for route protection**

**Step 4: Commit**

```bash
git add frontend/src/
git commit -m "feat: implement authentication pages and route protection"
```

---

### Task 17: Dashboard & Search Pages

**Files:**
- Create: `frontend/src/app/(authenticated)/dashboard/page.tsx`
- Create: `frontend/src/app/search/page.tsx`
- Create: `frontend/src/app/category/[slug]/page.tsx`

**Step 1: Create dashboard (my articles list with draft/published filter)**

**Step 2: Create search results page**

**Step 3: Create category filter page**

**Step 4: Commit**

```bash
git add frontend/src/
git commit -m "feat: implement dashboard, search, and category pages"
```

---

## Phase 8: Integration & Polish

### Task 18: Dark Theme & Styling Polish

**Files:**
- Modify: `frontend/src/app/globals.css`
- Modify: `frontend/tailwind.config.ts`

Color scheme (matching design mockups):
- Background: #0f172a (slate-900)
- Card background: #1e293b (slate-800)
- Text: #f1f5f9 (slate-100)
- Accent: #06b6d4 (cyan-500)
- Border: #334155 (slate-700)

**Step 1: Configure Tailwind dark theme**

**Step 2: Polish component styles**

**Step 3: Commit**

```bash
git add frontend/
git commit -m "style: apply dark theme matching design mockups"
```

---

### Task 19: SEO & Metadata

**Files:**
- Create: `frontend/src/app/sitemap.ts`
- Create: `frontend/src/app/robots.ts`
- Modify: `frontend/src/app/layout.tsx` (metadata)
- Modify: `frontend/src/app/articles/[slug]/page.tsx` (dynamic metadata)

**Step 1: Add static metadata to root layout**

**Step 2: Add dynamic metadata to article detail (title, description, OG image)**

**Step 3: Create sitemap and robots.ts**

**Step 4: Commit**

```bash
git add frontend/src/
git commit -m "feat: add SEO metadata, sitemap, and robots.txt"
```

---

### Task 20: Docker Build & Compose Verification

**Step 1: Create .env from .env.example**

```bash
cp .env.example .env
# Edit JWT_SECRET with a real secret
```

**Step 2: Build and run**

```bash
docker compose up --build
```

**Step 3: Verify all services are running**

- PostgreSQL: `localhost:5432`
- Backend: `localhost:8080/api/categories`
- Frontend: `localhost:3000`

**Step 4: Test full flow**

1. Visit `localhost:3000` -> Main page loads
2. Sign up -> Create account
3. Login -> JWT issued
4. Write article -> Save draft -> Publish
5. View article on main page -> Click -> Detail page

**Step 5: Commit**

```bash
git add .
git commit -m "chore: finalize Docker Compose configuration and verify full integration"
```

---

## Summary

| Phase | Tasks | Description |
|-------|-------|-------------|
| 1 | Task 1-3 | Project scaffolding (monorepo, backend, frontend, Docker) |
| 2 | Task 4-5 | Backend domain (Kotlin JPA entities, repositories) |
| 3 | Task 6 | Security & JWT authentication (Kotlin) |
| 4 | Task 7-8 | Kotlin data class DTOs & service layer |
| 5 | Task 9-10 | Kotlin REST controllers & seed data |
| 6 | Task 11-12 | Frontend core setup & shared components |
| 7 | Task 13-17 | Frontend pages (main, detail, editor, auth, dashboard) |
| 8 | Task 18-20 | Styling, SEO, Docker integration |

## Key Changes from Original (Java -> Kotlin)

| Aspect | Before (Java) | After (Kotlin) |
|--------|---------------|----------------|
| Language | Java 25 | Kotlin 2.1 |
| JDK | Corretto 25 | Corretto 21 (LTS) |
| Framework | Spring Boot 4.0.0 (milestone) | Spring Boot 3.4.1 (stable GA) |
| Build | `build.gradle` (Groovy) | `build.gradle.kts` (Kotlin DSL) |
| DTOs | Java records | Kotlin data classes |
| Entities | Lombok annotations | Kotlin primary constructors + jpa plugin |
| Null safety | Optional<T> | Kotlin nullable types (T?) |
| Boilerplate | Lombok (@Getter, @Setter, etc.) | None needed (Kotlin built-in) |
| Plugins | None | kotlin-spring, kotlin-jpa, allOpen |
