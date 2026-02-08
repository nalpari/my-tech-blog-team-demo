package com.devblog.dto.response

data class ArticleListResponse(
    val content: List<ArticleResponse>,
    val page: Int,
    val size: Int,
    val totalElements: Long,
    val totalPages: Int,
    val hasNext: Boolean
)
