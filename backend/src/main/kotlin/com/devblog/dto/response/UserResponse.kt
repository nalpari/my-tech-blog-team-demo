package com.devblog.dto.response

data class UserResponse(
    val id: Long,
    val name: String,
    val email: String,
    val avatarUrl: String?,
    val role: String,
    val title: String?
)
