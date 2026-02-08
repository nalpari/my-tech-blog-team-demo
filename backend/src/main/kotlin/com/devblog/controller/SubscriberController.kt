package com.devblog.controller

import com.devblog.dto.request.SubscribeRequest
import com.devblog.service.SubscriberService
import jakarta.validation.Valid
import org.springframework.http.HttpStatus
import org.springframework.web.bind.annotation.*

@RestController
@RequestMapping("/api/subscribers")
class SubscriberController(private val subscriberService: SubscriberService) {

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    fun subscribe(@Valid @RequestBody request: SubscribeRequest) =
        subscriberService.subscribe(request)
}
