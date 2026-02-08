package com.devblog.config

import com.devblog.entity.Category
import com.devblog.entity.Tag
import com.devblog.entity.User
import com.devblog.entity.enums.Role
import com.devblog.repository.CategoryRepository
import com.devblog.repository.TagRepository
import com.devblog.repository.UserRepository
import org.springframework.boot.CommandLineRunner
import org.springframework.security.crypto.password.PasswordEncoder
import org.springframework.context.annotation.Profile
import org.springframework.stereotype.Component

@Component
@Profile("dev", "default")
class DataInitializer(
    private val categoryRepository: CategoryRepository,
    private val tagRepository: TagRepository,
    private val userRepository: UserRepository,
    private val passwordEncoder: PasswordEncoder
) : CommandLineRunner {

    override fun run(vararg args: String?) {
        if (categoryRepository.count() > 0) return

        // Categories
        val categories = listOf(
            Category(name = "Engineering", slug = "engineering", description = "Software engineering articles"),
            Category(name = "Tutorials", slug = "tutorials", description = "Step-by-step guides"),
            Category(name = "Snippets", slug = "snippets", description = "Useful code snippets"),
            Category(name = "DevOps", slug = "devops", description = "Infrastructure and deployment"),
            Category(name = "Career", slug = "career", description = "Career advice and growth")
        )
        categoryRepository.saveAll(categories)

        // Tags
        val tags = listOf(
            Tag(name = "Kotlin", slug = "kotlin"),
            Tag(name = "Spring Boot", slug = "spring-boot"),
            Tag(name = "React", slug = "react"),
            Tag(name = "Next.js", slug = "nextjs"),
            Tag(name = "TypeScript", slug = "typescript"),
            Tag(name = "Docker", slug = "docker"),
            Tag(name = "PostgreSQL", slug = "postgresql"),
            Tag(name = "Kubernetes", slug = "kubernetes")
        )
        tagRepository.saveAll(tags)

        // Admin user
        if (!userRepository.existsByEmail("admin@devblog.com")) {
            userRepository.save(
                User(
                    email = "admin@devblog.com",
                    password = passwordEncoder.encode("admin1234"),
                    name = "Admin",
                    role = Role.ADMIN,
                    title = "Site Administrator"
                )
            )
        }
    }
}
