package com.workflow.dto;

import com.workflow.entity.Workflow;
import com.workflow.entity.WorkflowStep;
import com.workflow.entity.WorkflowTask;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

public class WorkflowDTOs {

    @Data
    public static class WorkflowRequest {
        private String name;
        private String description;
        private String priority;
        private String category;
        private String tags;
        private LocalDateTime dueDate;
        private Long ownerId;
        private List<StepRequest> steps;
    }

    @Data
    public static class StepRequest {
        private String name;
        private String description;
        private int stepOrder;
        private String type;
        private Long assignedToId;
        private boolean required;
    }

    @Data
    public static class TaskRequest {
        private Long workflowId;
        private String title;
        private String description;
        private String priority;
        private Long assigneeId;
        private LocalDateTime dueDate;
        private Long stepId;
    }

    @Data
    public static class WorkflowSummary {
        private Long id;
        private String name;
        private String description;
        private String status;
        private String priority;
        private String category;
        private int completionPercentage;
        private LocalDateTime dueDate;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
        private String ownerName;
        private String ownerInitials;
        private int totalTasks;
        private int completedTasks;
        private int totalSteps;
        private int completedSteps;

        public static WorkflowSummary from(Workflow w) {
            WorkflowSummary s = new WorkflowSummary();
            s.id = w.getId();
            s.name = w.getName();
            s.description = w.getDescription();
            s.status = w.getStatus().name();
            s.priority = w.getPriority() != null ? w.getPriority().name() : null;
            s.category = w.getCategory();
            s.completionPercentage = w.getCompletionPercentage();
            s.dueDate = w.getDueDate();
            s.createdAt = w.getCreatedAt();
            s.updatedAt = w.getUpdatedAt();
            if (w.getOwner() != null) {
                s.ownerName = w.getOwner().getFullName();
                s.ownerInitials = w.getOwner().getAvatarInitials();
            }
            s.totalTasks = w.getTasks().size();
            s.completedTasks = (int) w.getTasks().stream()
                .filter(t -> t.getStatus() == WorkflowTask.TaskStatus.COMPLETED).count();
            s.totalSteps = w.getSteps().size();
            s.completedSteps = (int) w.getSteps().stream()
                .filter(st -> st.getStatus() == WorkflowStep.StepStatus.COMPLETED).count();
            return s;
        }
    }

    @Data
    public static class TaskSummary {
        private Long id;
        private Long workflowId;
        private String workflowName;
        private String title;
        private String description;
        private String status;
        private String priority;
        private String assigneeName;
        private String assigneeInitials;
        private LocalDateTime dueDate;
        private LocalDateTime createdAt;

        public static TaskSummary from(WorkflowTask t) {
            TaskSummary s = new TaskSummary();
            s.id = t.getId();
            if (t.getWorkflow() != null) {
                s.workflowId = t.getWorkflow().getId();
                s.workflowName = t.getWorkflow().getName();
            }
            s.title = t.getTitle();
            s.description = t.getDescription();
            s.status = t.getStatus().name();
            s.priority = t.getPriority() != null ? t.getPriority().name() : null;
            if (t.getAssignee() != null) {
                s.assigneeName = t.getAssignee().getFullName();
                s.assigneeInitials = t.getAssignee().getAvatarInitials();
            }
            s.dueDate = t.getDueDate();
            s.createdAt = t.getCreatedAt();
            return s;
        }
    }

    @Data
    public static class AnalyticsSummary {
        private long totalWorkflows;
        private long activeWorkflows;
        private long completedWorkflows;
        private long pendingApproval;
        private long totalTasks;
        private long completedTasks;
        private long overdueTasks;
        private double completionRate;
        private List<StatusCount> workflowsByStatus;
        private List<StatusCount> tasksByStatus;

        @Data
        public static class StatusCount {
            private String status;
            private long count;
            public StatusCount(String status, long count) {
                this.status = status;
                this.count = count;
            }
        }
    }
}
