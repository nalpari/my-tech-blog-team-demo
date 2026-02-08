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

    fun getBySlug(slug: String): ArticleResponse {
        val article = articleRepository.findBySlug(slug)
            ?: throw IllegalArgumentException("Article not found")
        articleRepository.incrementViewCount(slug)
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
    fun getMyArticles(email: String, status: ArticleStatus?, page: Int, size: Int): ArticleListResponse {
        val author = userRepository.findByEmail(email)
            ?: throw IllegalArgumentException("Author not found")
        return getByAuthor(author.id, status, page, size)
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
