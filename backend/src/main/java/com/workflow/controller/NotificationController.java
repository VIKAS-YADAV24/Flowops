package com.workflow.controller;

import com.workflow.entity.Notification;
import com.workflow.entity.User;
import com.workflow.repository.UserRepository;
import com.workflow.security.UserDetailsImpl;
import com.workflow.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;
    private final UserRepository userRepository;

    private User getCurrentUser(Authentication auth) {
        UserDetailsImpl details = (UserDetailsImpl) auth.getPrincipal();
        return userRepository.findByUsername(details.getUsername())
            .orElseThrow(() -> new RuntimeException("User not found"));
    }

    @GetMapping
    public ResponseEntity<?> getNotifications(Authentication auth) {
        User user = getCurrentUser(auth);
        List<Notification> notifications = notificationService.getUserNotifications(user);
        return ResponseEntity.ok(notifications.stream().map(n -> {
            Map<String, Object> map = new HashMap<>();
            map.put("id", n.getId());
            map.put("title", n.getTitle());
            map.put("message", n.getMessage());
            map.put("type", n.getType().name());
            map.put("read", n.isRead());
            map.put("workflowId", n.getWorkflowId());
            map.put("taskId", n.getTaskId());
            map.put("createdAt", n.getCreatedAt().toString());
            return map;
        }).collect(Collectors.toList()));
    }

    @GetMapping("/unread-count")
    public ResponseEntity<?> getUnreadCount(Authentication auth) {
        User user = getCurrentUser(auth);
        return ResponseEntity.ok(Map.of("count", notificationService.getUnreadCount(user)));
    }

    @PatchMapping("/{id}/read")
    public ResponseEntity<?> markAsRead(@PathVariable Long id, Authentication auth) {
        User user = getCurrentUser(auth);
        notificationService.markAsRead(id, user);
        return ResponseEntity.ok(Map.of("message", "Marked as read"));
    }

    @PatchMapping("/mark-all-read")
    public ResponseEntity<?> markAllRead(Authentication auth) {
        User user = getCurrentUser(auth);
        notificationService.markAllAsRead(user);
        return ResponseEntity.ok(Map.of("message", "All notifications marked as read"));
    }
}
