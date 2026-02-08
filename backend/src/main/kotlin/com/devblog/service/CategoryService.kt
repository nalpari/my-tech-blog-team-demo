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
