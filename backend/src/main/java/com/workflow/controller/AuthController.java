package com.workflow.controller;

import com.workflow.dto.AuthDTOs.*;
import com.workflow.entity.User;
import com.workflow.repository.UserRepository;
import com.workflow.security.JwtUtils;
import com.workflow.security.UserDetailsImpl;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final PasswordEncoder encoder;
    private final JwtUtils jwtUtils;

    @PostMapping("/login")
    public ResponseEntity<?> authenticateUser(@Valid @RequestBody LoginRequest loginRequest) {
        Authentication authentication = authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(loginRequest.getUsername(), loginRequest.getPassword()));

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = jwtUtils.generateJwtToken(authentication);
        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();

        // Update last login
        userRepository.findByUsername(userDetails.getUsername()).ifPresent(u -> {
            u.setLastLogin(LocalDateTime.now());
            userRepository.save(u);
        });

        return ResponseEntity.ok(new JwtResponse(jwt, userDetails.getId(), userDetails.getUsername(),
            userDetails.getEmail(), userDetails.getFullName(), userDetails.getRole(),
            userRepository.findByUsername(userDetails.getUsername())
                .map(User::getDepartment).orElse(null),
            userRepository.findByUsername(userDetails.getUsername())
                .map(User::getAvatarInitials).orElse(null)));
    }

    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@Valid @RequestBody RegisterRequest request) {
        if (userRepository.existsByUsername(request.getUsername())) {
            return ResponseEntity.badRequest().body(new MessageResponse("Username already taken"));
        }
        if (userRepository.existsByEmail(request.getEmail())) {
            return ResponseEntity.badRequest().body(new MessageResponse("Email already in use"));
        }

        User.Role role = User.Role.EMPLOYEE;
        if (request.getRole() != null) {
            try { role = User.Role.valueOf(request.getRole().toUpperCase()); }
            catch (IllegalArgumentException ignored) {}
        }

        User user = User.builder()
            .username(request.getUsername()).email(request.getEmail())
            .password(encoder.encode(request.getPassword()))
            .fullName(request.getFullName()).department(request.getDepartment())
            .role(role).build();

        userRepository.save(user);
        return ResponseEntity.ok(new MessageResponse("User registered successfully"));
    }

    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser(Authentication authentication) {
        if (authentication == null) return ResponseEntity.status(401).build();
        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
        return userRepository.findByUsername(userDetails.getUsername())
            .map(u -> ResponseEntity.ok(new JwtResponse("", u.getId(), u.getUsername(),
                u.getEmail(), u.getFullName(), u.getRole().name(),
                u.getDepartment(), u.getAvatarInitials())))
            .orElse(ResponseEntity.notFound().build());
    }
}
