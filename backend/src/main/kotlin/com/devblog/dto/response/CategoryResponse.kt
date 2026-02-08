package com.devblog.dto.response

data class CategoryResponse(
    val id: Long,
    val name: String,
    val slug: String,
    val description: String?
)
