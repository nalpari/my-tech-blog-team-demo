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
