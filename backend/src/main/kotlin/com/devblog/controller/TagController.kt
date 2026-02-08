package com.devblog.controller

import com.devblog.dto.response.TagResponse
import com.devblog.service.TagService
import org.springframework.web.bind.annotation.*

@RestController
@RequestMapping("/api/tags")
class TagController(private val tagService: TagService) {

    @GetMapping
    fun getAll(): List<TagResponse> = tagService.getAll()

    @GetMapping("/trending")
    fun getTrending(): List<TagResponse> = tagService.getTrending()
}
