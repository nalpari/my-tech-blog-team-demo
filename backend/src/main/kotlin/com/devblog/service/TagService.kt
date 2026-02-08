package com.devblog.service

import com.devblog.dto.response.TagResponse
import com.devblog.repository.TagRepository
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional

@Service
@Transactional(readOnly = true)
class TagService(private val tagRepository: TagRepository) {

    fun getAll(): List<TagResponse> =
        tagRepository.findAll().map { TagResponse(id = it.id, name = it.name, slug = it.slug) }

    fun getTrending(): List<TagResponse> =
        tagRepository.findTrendingTags().map { TagResponse(id = it.id, name = it.name, slug = it.slug) }
}
