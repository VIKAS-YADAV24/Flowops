package com.workflow.controller;

import com.workflow.entity.User;
import com.workflow.repository.UserRepository;
import com.workflow.security.UserDetailsImpl;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserRepository userRepository;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public ResponseEntity<?> getAllUsers() {
        List<User> users = userRepository.findAll();
        return ResponseEntity.ok(users.stream().map(u -> Map.of(
            "id", u.getId(),
            "username", u.getUsername(),
            "email", u.getEmail(),
            "fullName", u.getFullName() != null ? u.getFullName() : "",
            "role", u.getRole().name(),
            "department", u.getDepartment() != null ? u.getDepartment() : "",
            "avatarInitials", u.getAvatarInitials() != null ? u.getAvatarInitials() : "",
            "active", u.isActive()
        )).collect(Collectors.toList()));
    }

    @GetMapping("/me")
    public ResponseEntity<?> getProfile(Authentication auth) {
        UserDetailsImpl details = (UserDetailsImpl) auth.getPrincipal();
        return userRepository.findByUsername(details.getUsername())
            .map(u -> ResponseEntity.ok((Object) Map.of(
                "id", u.getId(),
                "username", u.getUsername(),
                "email", u.getEmail(),
                "fullName", u.getFullName() != null ? u.getFullName() : "",
                "role", u.getRole().name(),
                "department", u.getDepartment() != null ? u.getDepartment() : "",
                "avatarInitials", u.getAvatarInitials() != null ? u.getAvatarInitials() : ""
            )))
            .orElse(ResponseEntity.notFound().build());
    }

    @PatchMapping("/me")
    public ResponseEntity<?> updateProfile(@RequestBody Map<String, String> body, Authentication auth) {
        UserDetailsImpl details = (UserDetailsImpl) auth.getPrincipal();
        return userRepository.findByUsername(details.getUsername()).map(u -> {
            if (body.containsKey("fullName")) u.setFullName(body.get("fullName"));
            if (body.containsKey("department")) u.setDepartment(body.get("department"));
            userRepository.save(u);
            return ResponseEntity.ok((Object) Map.of("message", "Profile updated"));
        }).orElse(ResponseEntity.notFound().build());
    }
}
