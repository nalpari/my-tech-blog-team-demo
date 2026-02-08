package com.devblog.service

import com.devblog.dto.request.SubscribeRequest
import com.devblog.entity.Subscriber
import com.devblog.repository.SubscriberRepository
import org.springframework.stereotype.Service

@Service
class SubscriberService(private val subscriberRepository: SubscriberRepository) {

    fun subscribe(request: SubscribeRequest) {
        check(!subscriberRepository.existsByEmail(request.email)) { "Already subscribed" }
        subscriberRepository.save(Subscriber(email = request.email))
    }
}
