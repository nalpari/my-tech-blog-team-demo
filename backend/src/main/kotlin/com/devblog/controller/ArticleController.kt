package com.devblog.controller

import com.devblog.dto.request.ArticleRequest
import com.devblog.dto.response.ArticleListResponse
import com.devblog.dto.response.ArticleResponse
import com.devblog.entity.enums.ArticleStatus
import com.devblog.service.ArticleService
import jakarta.validation.Valid
import org.springframework.http.HttpStatus
import org.springframework.security.core.annotation.AuthenticationPrincipal
import org.springframework.security.core.userdetails.UserDetails
import org.springframework.web.bind.annotation.*

@RestController
@RequestMapping("/api/articles")
class ArticleController(private val articleService: ArticleService) {

    @GetMapping
    fun getPublished(
        @RequestParam(defaultValue = "0") page: Int,
        @RequestParam(defaultValue = "10") size: Int,
        @RequestParam(defaultValue = "latest") sort: String
    ): ArticleListResponse = articleService.getPublished(page, size, sort)

    @GetMapping("/{slug}")
    fun getBySlug(@PathVariable slug: String): ArticleResponse =
        articleService.getBySlug(slug)

    @GetMapping("/search")
    fun search(
        @RequestParam q: String,
        @RequestParam(defaultValue = "0") page: Int,
        @RequestParam(defaultValue = "10") size: Int
    ): ArticleListResponse = articleService.search(q, page, size)

    @GetMapping("/category/{categorySlug}")
    fun getByCategory(
        @PathVariable categorySlug: String,
        @RequestParam(defaultValue = "0") page: Int,
        @RequestParam(defaultValue = "10") size: Int
    ): ArticleListResponse = articleService.getByCategory(categorySlug, page, size)

    @GetMapping("/author/{authorId}")
    fun getByAuthor(
        @PathVariable authorId: Long,
        @RequestParam(defaultValue = "0") page: Int,
        @RequestParam(defaultValue = "10") size: Int
    ): ArticleListResponse = articleService.getByAuthor(authorId, ArticleStatus.PUBLISHED, page, size)

    @GetMapping("/my")
    fun getMyArticles(
        @AuthenticationPrincipal user: UserDetails,
        @RequestParam(required = false) status: ArticleStatus?,
        @RequestParam(defaultValue = "0") page: Int,
        @RequestParam(defaultValue = "10") size: Int
    ): ArticleListResponse = articleService.getMyArticles(user.username, status, page, size)

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    fun create(
        @Valid @RequestBody request: ArticleRequest,
        @AuthenticationPrincipal user: UserDetails
    ): ArticleResponse = articleService.create(request, user.username)

    @PutMapping("/{id}")
    fun update(
        @PathVariable id: Long,
        @Valid @RequestBody request: ArticleRequest,
        @AuthenticationPrincipal user: UserDetails
    ): ArticleResponse = articleService.update(id, request, user.username)

    @PutMapping("/{id}/publish")
    fun publish(
        @PathVariable id: Long,
        @AuthenticationPrincipal user: UserDetails
    ): ArticleResponse = articleService.publish(id, user.username)

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    fun delete(
        @PathVariable id: Long,
        @AuthenticationPrincipal user: UserDetails
    ) = articleService.delete(id, user.username)
}
