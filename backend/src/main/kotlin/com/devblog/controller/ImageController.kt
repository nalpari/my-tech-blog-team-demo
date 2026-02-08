package com.devblog.controller

import com.devblog.service.ImageService
import org.springframework.core.io.UrlResource
import org.springframework.http.MediaType
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.*
import org.springframework.web.multipart.MultipartFile
import java.nio.file.Files

@RestController
@RequestMapping("/api/images")
class ImageController(private val imageService: ImageService) {

    @PostMapping
    fun upload(@RequestParam("file") file: MultipartFile): Map<String, String> =
        mapOf("url" to imageService.upload(file))

    @GetMapping("/{filename}")
    fun get(@PathVariable filename: String): ResponseEntity<UrlResource> {
        val path = imageService.getImagePath(filename)
        val resource = UrlResource(path.toUri())
        val contentType = Files.probeContentType(path) ?: "application/octet-stream"
        return ResponseEntity.ok()
            .contentType(MediaType.parseMediaType(contentType))
            .body(resource)
    }
}
