package com.devblog.repository

import com.devblog.entity.Subscriber
import org.springframework.data.jpa.repository.JpaRepository

interface SubscriberRepository : JpaRepository<Subscriber, Long> {
    fun existsByEmail(email: String): Boolean
}
