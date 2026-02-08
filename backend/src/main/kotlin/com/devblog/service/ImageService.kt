package com.devblog.service

import org.springframework.beans.factory.annotation.Value
import org.springframework.stereotype.Service
import org.springframework.web.multipart.MultipartFile
import java.nio.file.Files
import java.nio.file.Path
import java.nio.file.Paths
import java.util.*

@Service
class ImageService(
    @Value("\${app.upload-dir:uploads}") private val uploadDir: String
) {

    companion object {
        private val ALLOWED_CONTENT_TYPES = setOf(
            "image/jpeg", "image/png", "image/gif", "image/webp"
        )
        private val ALLOWED_EXTENSIONS = setOf("jpg", "jpeg", "png", "gif", "webp")
    }

    fun upload(file: MultipartFile): String {
        val contentType = file.contentType
        require(contentType in ALLOWED_CONTENT_TYPES) {
            "Invalid file type: $contentType. Allowed: ${ALLOWED_CONTENT_TYPES.joinToString()}"
        }

        val extension = file.originalFilename
            ?.substringAfterLast('.', "")
            ?.lowercase()
            ?: ""
        require(extension in ALLOWED_EXTENSIONS) {
            "Invalid file extension: $extension. Allowed: ${ALLOWED_EXTENSIONS.joinToString()}"
        }

        val dir: Path = Paths.get(uploadDir)
        if (!Files.exists(dir)) Files.createDirectories(dir)

        val filename = "${UUID.randomUUID()}.$extension"
        val target = dir.resolve(filename)
        file.transferTo(target)

        return "/api/images/$filename"
    }

    fun getImagePath(filename: String): Path {
        val baseDir = Paths.get(uploadDir).normalize()
        val resolved = baseDir.resolve(filename).normalize()
        require(resolved.startsWith(baseDir)) { "Invalid filename" }
        require(Files.exists(resolved)) { "Image not found" }
        return resolved
    }
}
