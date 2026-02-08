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
