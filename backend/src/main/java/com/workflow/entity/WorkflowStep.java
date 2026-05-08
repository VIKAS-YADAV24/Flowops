package com.workflow.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "workflow_steps")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class WorkflowStep {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "workflow_id", nullable = false)
    private Workflow workflow;

    @Column(nullable = false)
    private String name;

    @Column(length = 500)
    private String description;

    @Column(name = "step_order", nullable = false)
    private int stepOrder;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private StepStatus status = StepStatus.PENDING;

    @Enumerated(EnumType.STRING)
    private StepType type;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assigned_to")
    private User assignedTo;

    @Column(name = "is_required")
    @Builder.Default
    private boolean required = true;

    @Column(name = "completed_at")
    private LocalDateTime completedAt;

    @Column(name = "notes", length = 1000)
    private String notes;

    public enum StepStatus {
        PENDING, IN_PROGRESS, COMPLETED, SKIPPED, REJECTED
    }

    public enum StepType {
        APPROVAL, REVIEW, TASK, NOTIFICATION, DECISION, SIGN_OFF
    }
}
