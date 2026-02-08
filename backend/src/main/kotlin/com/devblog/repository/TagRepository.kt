package com.devblog.repository

import com.devblog.entity.Tag
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.Query

interface TagRepository : JpaRepository<Tag, Long> {
    fun findByName(name: String): Tag?
    fun findBySlug(slug: String): Tag?

    @Query(
        value = "SELECT t.* FROM tags t " +
                "JOIN article_tags at ON t.id = at.tag_id " +
                "GROUP BY t.id ORDER BY COUNT(at.article_id) DESC LIMIT 10",
        nativeQuery = true
    )
    fun findTrendingTags(): List<Tag>
}
