package com.devblog.repository

import com.devblog.entity.Category
import org.springframework.data.jpa.repository.JpaRepository

interface CategoryRepository : JpaRepository<Category, Long> {
    fun findBySlug(slug: String): Category?
}
