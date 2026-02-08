package com.devblog.controller

import com.devblog.dto.request.LoginRequest
import com.devblog.dto.request.SignupRequest
import com.devblog.dto.response.AuthResponse
import com.devblog.service.AuthService
import jakarta.validation.Valid
import org.springframework.http.HttpStatus
import org.springframework.web.bind.annotation.*

@RestController
@RequestMapping("/api/auth")
class AuthController(private val authService: AuthService) {

    @PostMapping("/signup")
    @ResponseStatus(HttpStatus.CREATED)
    fun signup(@Valid @RequestBody request: SignupRequest): AuthResponse =
        authService.signup(request)

    @PostMapping("/login")
    fun login(@Valid @RequestBody request: LoginRequest): AuthResponse =
        authService.login(request)

    @PostMapping("/refresh")
    fun refresh(@RequestBody body: Map<String, String>): AuthResponse =
        authService.refresh(body["refreshToken"] ?: throw IllegalArgumentException("Missing refresh token"))
}
