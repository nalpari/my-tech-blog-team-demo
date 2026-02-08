package com.devblog.entity

import jakarta.persistence.*
import org.hibernate.annotations.CreationTimestamp
import java.time.LocalDateTime

@Entity
@Table(name = "subscribers")
class Subscriber(
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    val id: Long = 0,

    @Column(nullable = false, unique = true)
    var email: String,

    @CreationTimestamp
    val subscribedAt: LocalDateTime? = null,

    @Column(nullable = false)
    var isActive: Boolean = true
)
