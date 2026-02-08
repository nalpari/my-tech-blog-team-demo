package com.devblog.entity

import jakarta.persistence.*

@Entity
@Table(name = "categories")
class Category(
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    val id: Long = 0,

    @Column(nullable = false, unique = true, length = 50)
    var name: String,

    @Column(nullable = false, unique = true, length = 50)
    var slug: String,

    @Column(length = 200)
    var description: String? = null
)
