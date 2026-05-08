package com.workflow.controller;

import com.workflow.dto.WorkflowDTOs.*;
import com.workflow.entity.User;
import com.workflow.repository.UserRepository;
import com.workflow.security.UserDetailsImpl;
import com.workflow.service.WorkflowService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/tasks")
@RequiredArgsConstructor
public class TaskController {

    private final WorkflowService workflowService;
    private final UserRepository userRepository;

    private User getCurrentUser(Authentication auth) {
        UserDetailsImpl details = (UserDetailsImpl) auth.getPrincipal();
        return userRepository.findByUsername(details.getUsername())
            .orElseThrow(() -> new RuntimeException("User not found"));
    }

    @GetMapping
    public ResponseEntity<?> getTasks(Authentication auth) {
        User user = getCurrentUser(auth);
        if (user.getRole() == User.Role.ADMIN || user.getRole() == User.Role.MANAGER) {
            return ResponseEntity.ok(workflowService.getAllTasks());
        }
        return ResponseEntity.ok(workflowService.getTasksForUser(user));
    }

    @PostMapping
    public ResponseEntity<?> createTask(@RequestBody TaskRequest request, Authentication auth) {
        User creator = getCurrentUser(auth);
        return ResponseEntity.ok(workflowService.createTask(request, creator));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<?> updateTaskStatus(@PathVariable Long id,
                                               @RequestBody Map<String, String> body,
                                               Authentication auth) {
        User user = getCurrentUser(auth);
        return ResponseEntity.ok(workflowService.updateTaskStatus(id, body.get("status"), user));
    }
}
