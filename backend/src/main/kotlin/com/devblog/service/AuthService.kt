package com.devblog.service

import com.devblog.dto.request.LoginRequest
import com.devblog.dto.request.SignupRequest
import com.devblog.dto.response.AuthResponse
import com.devblog.dto.response.UserResponse
import com.devblog.entity.User
import com.devblog.repository.UserRepository
import com.devblog.security.JwtProvider
import org.springframework.security.authentication.AuthenticationManager
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken
import org.springframework.security.crypto.password.PasswordEncoder
import org.springframework.stereotype.Service

@Service
class AuthService(
    private val userRepository: UserRepository,
    private val passwordEncoder: PasswordEncoder,
    private val jwtProvider: JwtProvider,
    private val authenticationManager: AuthenticationManager
) {

    fun signup(request: SignupRequest): AuthResponse {
        check(!userRepository.existsByEmail(request.email)) { "Email already registered" }

        val user = User(
            email = request.email,
            password = passwordEncoder.encode(request.password),
            name = request.name
        )
        userRepository.save(user)

        return generateAuthResponse(user)
    }

    fun login(request: LoginRequest): AuthResponse {
        authenticationManager.authenticate(
            UsernamePasswordAuthenticationToken(request.email, request.password)
        )
        val user = userRepository.findByEmail(request.email)
            ?: throw IllegalArgumentException("User not found")

        return generateAuthResponse(user)
    }

    fun refresh(refreshToken: String): AuthResponse {
        check(jwtProvider.validateToken(refreshToken)) { "Invalid refresh token" }

        val email = jwtProvider.getEmailFromToken(refreshToken)
        val user = userRepository.findByEmail(email)
            ?: throw IllegalArgumentException("User not found")

        return generateAuthResponse(user)
    }

    private fun generateAuthResponse(user: User): AuthResponse {
        val accessToken = jwtProvider.generateAccessToken(user.email, user.role.name)
        val refreshToken = jwtProvider.generateRefreshToken(user.email)

        return AuthResponse(
            accessToken = accessToken,
            refreshToken = refreshToken,
            user = user.toResponse()
        )
    }

    private fun User.toResponse() = UserResponse(
        id = id,
        name = name,
        email = email,
        avatarUrl = avatarUrl,
        role = role.name,
        title = title
    )
}
