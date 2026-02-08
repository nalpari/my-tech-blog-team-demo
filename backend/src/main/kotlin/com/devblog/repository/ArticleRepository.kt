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
