package com.workflow.controller;

import com.workflow.dto.WorkflowDTOs.*;
import com.workflow.entity.User;
import com.workflow.repository.UserRepository;
import com.workflow.security.UserDetailsImpl;
import com.workflow.service.WorkflowService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/workflows")
@RequiredArgsConstructor
public class WorkflowController {

    private final WorkflowService workflowService;
    private final UserRepository userRepository;

    private User getCurrentUser(Authentication auth) {
        UserDetailsImpl details = (UserDetailsImpl) auth.getPrincipal();
        return userRepository.findByUsername(details.getUsername())
            .orElseThrow(() -> new RuntimeException("User not found"));
    }

    @GetMapping
    public ResponseEntity<?> getWorkflows(Authentication auth) {
        User user = getCurrentUser(auth);
        return ResponseEntity.ok(workflowService.getWorkflowsForUser(user));
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getWorkflow(@PathVariable Long id) {
        return workflowService.getWorkflowById(id)
            .map(w -> ResponseEntity.ok(WorkflowSummary.from(w)))
            .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER','EMPLOYEE')")
    public ResponseEntity<?> createWorkflow(@RequestBody WorkflowRequest request, Authentication auth) {
        User creator = getCurrentUser(auth);
        return ResponseEntity.ok(WorkflowSummary.from(workflowService.createWorkflow(request, creator)));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public ResponseEntity<?> updateStatus(@PathVariable Long id,
                                           @RequestBody Map<String, String> body,
                                           Authentication auth) {
        User user = getCurrentUser(auth);
        return ResponseEntity.ok(workflowService.updateWorkflowStatus(id, body.get("status"), user));
    }

    @PatchMapping("/{id}/completion")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public ResponseEntity<?> updateCompletion(@PathVariable Long id,
                                               @RequestBody Map<String, Integer> body) {
        return ResponseEntity.ok(workflowService.updateCompletionPercentage(id, body.get("percentage")));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteWorkflow(@PathVariable Long id) {
        workflowService.deleteWorkflow(id);
        return ResponseEntity.ok(Map.of("message", "Workflow deleted"));
    }

    @GetMapping("/analytics")
    public ResponseEntity<?> getAnalytics() {
        return ResponseEntity.ok(workflowService.getAnalytics());
    }
}
