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
