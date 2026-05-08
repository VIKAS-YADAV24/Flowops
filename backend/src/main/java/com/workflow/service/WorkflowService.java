package com.workflow.service;

import com.workflow.dto.WorkflowDTOs.*;
import com.workflow.entity.*;
import com.workflow.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class WorkflowService {

    private final WorkflowRepository workflowRepository;
    private final WorkflowTaskRepository taskRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    public List<WorkflowSummary> getAllWorkflows() {
        return workflowRepository.findAll().stream()
            .map(WorkflowSummary::from).collect(Collectors.toList());
    }

    public List<WorkflowSummary> getWorkflowsForUser(User user) {
        if (user.getRole() == User.Role.ADMIN || user.getRole() == User.Role.MANAGER) {
            return getAllWorkflows();
        }
        return workflowRepository.findByCreatedByOrOwner(user).stream()
            .map(WorkflowSummary::from).collect(Collectors.toList());
    }

    public Optional<Workflow> getWorkflowById(Long id) {
        return workflowRepository.findById(id);
    }

    @Transactional
    public Workflow createWorkflow(WorkflowRequest request, User creator) {
        Workflow workflow = Workflow.builder()
            .name(request.getName())
            .description(request.getDescription())
            .priority(request.getPriority() != null ?
                Workflow.Priority.valueOf(request.getPriority()) : Workflow.Priority.MEDIUM)
            .category(request.getCategory())
            .tags(request.getTags())
            .dueDate(request.getDueDate())
            .status(Workflow.Status.DRAFT)
            .createdBy(creator)
            .build();

        if (request.getOwnerId() != null) {
            userRepository.findById(request.getOwnerId()).ifPresent(workflow::setOwner);
        } else {
            workflow.setOwner(creator);
        }

        if (request.getSteps() != null && !request.getSteps().isEmpty()) {
            List<WorkflowStep> steps = new ArrayList<>();
            for (StepRequest sr : request.getSteps()) {
                WorkflowStep step = WorkflowStep.builder()
                    .workflow(workflow).name(sr.getName())
                    .description(sr.getDescription()).stepOrder(sr.getStepOrder())
                    .type(sr.getType() != null ?
                        WorkflowStep.StepType.valueOf(sr.getType()) : WorkflowStep.StepType.TASK)
                    .required(sr.isRequired()).build();
                if (sr.getAssignedToId() != null) {
                    userRepository.findById(sr.getAssignedToId()).ifPresent(step::setAssignedTo);
                }
                steps.add(step);
            }
            workflow.setSteps(steps);
        }

        return workflowRepository.save(workflow);
    }

    @Transactional
    public Workflow updateWorkflowStatus(Long workflowId, String status, User user) {
        Workflow workflow = workflowRepository.findById(workflowId)
            .orElseThrow(() -> new RuntimeException("Workflow not found"));

        Workflow.Status newStatus = Workflow.Status.valueOf(status);
        workflow.setStatus(newStatus);

        if (newStatus == Workflow.Status.COMPLETED) {
            workflow.setCompletedAt(LocalDateTime.now());
            workflow.setCompletionPercentage(100);
        }

        workflow = workflowRepository.save(workflow);

        // Notify owner
        if (workflow.getOwner() != null && !workflow.getOwner().getId().equals(user.getId())) {
            notificationService.sendNotification(
                workflow.getOwner().getId(),
                "Workflow Status Updated",
                "\"" + workflow.getName() + "\" status changed to " + status,
                Notification.NotificationType.WORKFLOW_UPDATED,
                workflowId, null
            );
        }
        return workflow;
    }

    @Transactional
    public Workflow updateCompletionPercentage(Long workflowId, int percentage) {
        Workflow workflow = workflowRepository.findById(workflowId)
            .orElseThrow(() -> new RuntimeException("Workflow not found"));
        workflow.setCompletionPercentage(Math.max(0, Math.min(100, percentage)));
        return workflowRepository.save(workflow);
    }

    @Transactional
    public WorkflowTask createTask(TaskRequest request, User creator) {
        Workflow workflow = workflowRepository.findById(request.getWorkflowId())
            .orElseThrow(() -> new RuntimeException("Workflow not found"));

        WorkflowTask task = WorkflowTask.builder()
            .workflow(workflow).title(request.getTitle())
            .description(request.getDescription())
            .priority(request.getPriority() != null ?
                Workflow.Priority.valueOf(request.getPriority()) : Workflow.Priority.MEDIUM)
            .dueDate(request.getDueDate()).createdBy(creator)
            .stepId(request.getStepId()).build();

        if (request.getAssigneeId() != null) {
            userRepository.findById(request.getAssigneeId()).ifPresent(assignee -> {
                task.setAssignee(assignee);
                notificationService.sendNotification(
                    assignee.getId(), "New Task Assigned",
                    "You have been assigned: \"" + request.getTitle() + "\"",
                    Notification.NotificationType.TASK_ASSIGNED,
                    workflow.getId(), null
                );
            });
        }

        return taskRepository.save(task);
    }

    @Transactional
    public WorkflowTask updateTaskStatus(Long taskId, String status, User user) {
        WorkflowTask task = taskRepository.findById(taskId)
            .orElseThrow(() -> new RuntimeException("Task not found"));
        task.setStatus(WorkflowTask.TaskStatus.valueOf(status));
        if (task.getStatus() == WorkflowTask.TaskStatus.COMPLETED) {
            task.setCompletedAt(LocalDateTime.now());
        }
        task = taskRepository.save(task);
        recalculateWorkflowCompletion(task.getWorkflow().getId());
        return task;
    }

    private void recalculateWorkflowCompletion(Long workflowId) {
        workflowRepository.findById(workflowId).ifPresent(workflow -> {
            List<WorkflowTask> tasks = workflow.getTasks();
            if (!tasks.isEmpty()) {
                long completed = tasks.stream()
                    .filter(t -> t.getStatus() == WorkflowTask.TaskStatus.COMPLETED).count();
                int pct = (int) ((completed * 100) / tasks.size());
                workflow.setCompletionPercentage(pct);
                workflowRepository.save(workflow);
            }
        });
    }

    public List<TaskSummary> getTasksForUser(User user) {
        return taskRepository.findByAssignee(user).stream()
            .map(TaskSummary::from).collect(Collectors.toList());
    }

    public List<TaskSummary> getAllTasks() {
        return taskRepository.findAll().stream()
            .map(TaskSummary::from).collect(Collectors.toList());
    }

    public AnalyticsSummary getAnalytics() {
        AnalyticsSummary analytics = new AnalyticsSummary();
        List<Workflow> all = workflowRepository.findAll();
        List<WorkflowTask> allTasks = taskRepository.findAll();

        analytics.setTotalWorkflows(all.size());
        analytics.setActiveWorkflows(all.stream()
            .filter(w -> w.getStatus() == Workflow.Status.ACTIVE ||
                         w.getStatus() == Workflow.Status.IN_PROGRESS).count());
        analytics.setCompletedWorkflows(all.stream()
            .filter(w -> w.getStatus() == Workflow.Status.COMPLETED).count());
        analytics.setPendingApproval(all.stream()
            .filter(w -> w.getStatus() == Workflow.Status.PENDING_APPROVAL).count());

        analytics.setTotalTasks(allTasks.size());
        analytics.setCompletedTasks(allTasks.stream()
            .filter(t -> t.getStatus() == WorkflowTask.TaskStatus.COMPLETED).count());
        analytics.setOverdueTasks(allTasks.stream()
            .filter(t -> t.getDueDate() != null && t.getDueDate().isBefore(LocalDateTime.now())
                && t.getStatus() != WorkflowTask.TaskStatus.COMPLETED).count());

        if (analytics.getTotalTasks() > 0) {
            analytics.setCompletionRate(
                (double) analytics.getCompletedTasks() / analytics.getTotalTasks() * 100);
        }

        analytics.setWorkflowsByStatus(
            java.util.Arrays.stream(Workflow.Status.values())
                .map(s -> new AnalyticsSummary.StatusCount(s.name(),
                    all.stream().filter(w -> w.getStatus() == s).count()))
                .filter(sc -> sc.getCount() > 0)
                .collect(Collectors.toList())
        );

        analytics.setTasksByStatus(
            java.util.Arrays.stream(WorkflowTask.TaskStatus.values())
                .map(s -> new AnalyticsSummary.StatusCount(s.name(),
                    allTasks.stream().filter(t -> t.getStatus() == s).count()))
                .filter(sc -> sc.getCount() > 0)
                .collect(Collectors.toList())
        );

        return analytics;
    }

    @Transactional
    public void deleteWorkflow(Long id) {
        workflowRepository.deleteById(id);
    }
}
