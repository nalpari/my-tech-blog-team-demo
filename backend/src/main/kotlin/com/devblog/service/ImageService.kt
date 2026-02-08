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

    fun upload(file: MultipartFile): String {
        val dir: Path = Paths.get(uploadDir)
        if (!Files.exists(dir)) Files.createDirectories(dir)

        val extension = file.originalFilename?.substringAfterLast('.', "png") ?: "png"
        val filename = "${UUID.randomUUID()}.$extension"
        val target = dir.resolve(filename)
        file.transferTo(target)

        return "/api/images/$filename"
    }

    fun getImagePath(filename: String): Path =
        Paths.get(uploadDir).resolve(filename)
}
