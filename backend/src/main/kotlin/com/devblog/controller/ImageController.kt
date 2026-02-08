package com.devblog.controller

import com.devblog.service.ImageService
import org.springframework.core.io.UrlResource
import org.springframework.http.MediaType
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.*
import org.springframework.web.multipart.MultipartFile

@RestController
@RequestMapping("/api/images")
class ImageController(private val imageService: ImageService) {

    @PostMapping
    fun upload(@RequestParam("file") file: MultipartFile): Map<String, String> =
        mapOf("url" to imageService.upload(file))

    @GetMapping("/{filename}")
    fun get(@PathVariable filename: String): ResponseEntity<UrlResource> {
        val resource = UrlResource(imageService.getImagePath(filename).toUri())
        return ResponseEntity.ok()
            .contentType(MediaType.IMAGE_PNG)
            .body(resource)
    }
}
