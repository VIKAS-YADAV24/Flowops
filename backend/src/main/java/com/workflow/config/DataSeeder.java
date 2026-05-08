package com.workflow.config;

import com.workflow.entity.*;
import com.workflow.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDateTime;
import java.util.List;

@Configuration
@RequiredArgsConstructor
public class DataSeeder {

    private final UserRepository userRepository;
    private final WorkflowRepository workflowRepository;
    private final WorkflowTaskRepository taskRepository;
    private final NotificationRepository notificationRepository;
    private final PasswordEncoder passwordEncoder;

    @Bean
    public CommandLineRunner seedData() {
        return args -> {
            if (userRepository.count() > 0) return;

            // Create Users
            User admin = userRepository.save(User.builder()
                .username("admin").email("admin@workflow.com").fullName("Alex Admin")
                .password(passwordEncoder.encode("admin123")).role(User.Role.ADMIN)
                .department("Engineering").avatarInitials("AA").build());

            User manager = userRepository.save(User.builder()
                .username("manager").email("manager@workflow.com").fullName("Morgan Lee")
                .password(passwordEncoder.encode("manager123")).role(User.Role.MANAGER)
                .department("Operations").avatarInitials("ML").build());

            User employee1 = userRepository.save(User.builder()
                .username("john").email("john@workflow.com").fullName("John Doe")
                .password(passwordEncoder.encode("john123")).role(User.Role.EMPLOYEE)
                .department("Finance").avatarInitials("JD").build());

            User employee2 = userRepository.save(User.builder()
                .username("sarah").email("sarah@workflow.com").fullName("Sarah Kim")
                .password(passwordEncoder.encode("sarah123")).role(User.Role.EMPLOYEE)
                .department("HR").avatarInitials("SK").build());

            userRepository.save(User.builder()
                .username("viewer").email("viewer@workflow.com").fullName("Victor Ray")
                .password(passwordEncoder.encode("viewer123")).role(User.Role.VIEWER)
                .department("Audit").avatarInitials("VR").build());

            // Workflow 1 - Active Invoice Approval
            Workflow w1 = Workflow.builder()
                .name("Invoice Approval Process").description("Monthly vendor invoice review and approval chain")
                .status(Workflow.Status.IN_PROGRESS).priority(Workflow.Priority.HIGH)
                .createdBy(manager).owner(manager)
                .dueDate(LocalDateTime.now().plusDays(3)).category("Finance")
                .completionPercentage(60).build();
            w1 = workflowRepository.save(w1);

            WorkflowStep s1a = WorkflowStep.builder().workflow(w1).name("Finance Review")
                .stepOrder(1).status(WorkflowStep.StepStatus.COMPLETED)
                .type(WorkflowStep.StepType.REVIEW).assignedTo(employee1).build();
            WorkflowStep s1b = WorkflowStep.builder().workflow(w1).name("Manager Approval")
                .stepOrder(2).status(WorkflowStep.StepStatus.IN_PROGRESS)
                .type(WorkflowStep.StepType.APPROVAL).assignedTo(manager).build();
            WorkflowStep s1c = WorkflowStep.builder().workflow(w1).name("Final Sign-off")
                .stepOrder(3).status(WorkflowStep.StepStatus.PENDING)
                .type(WorkflowStep.StepType.SIGN_OFF).assignedTo(admin).build();
            w1.setSteps(List.of(s1a, s1b, s1c));
            workflowRepository.save(w1);

            taskRepository.save(WorkflowTask.builder().workflow(w1).title("Verify invoice amounts")
                .status(WorkflowTask.TaskStatus.COMPLETED).priority(Workflow.Priority.HIGH)
                .assignee(employee1).createdBy(manager)
                .dueDate(LocalDateTime.now().minusDays(1)).build());
            taskRepository.save(WorkflowTask.builder().workflow(w1).title("Cross-check vendor details")
                .status(WorkflowTask.TaskStatus.IN_PROGRESS).priority(Workflow.Priority.MEDIUM)
                .assignee(employee1).createdBy(manager)
                .dueDate(LocalDateTime.now().plusDays(1)).build());
            taskRepository.save(WorkflowTask.builder().workflow(w1).title("Prepare approval memo")
                .status(WorkflowTask.TaskStatus.TODO).priority(Workflow.Priority.HIGH)
                .assignee(manager).createdBy(manager)
                .dueDate(LocalDateTime.now().plusDays(2)).build());

            // Workflow 2 - HR Onboarding
            Workflow w2 = Workflow.builder()
                .name("Employee Onboarding - Q1 2025").description("New hire onboarding checklist and task tracking")
                .status(Workflow.Status.ACTIVE).priority(Workflow.Priority.MEDIUM)
                .createdBy(employee2).owner(employee2)
                .dueDate(LocalDateTime.now().plusDays(14)).category("HR")
                .completionPercentage(25).build();
            w2 = workflowRepository.save(w2);

            taskRepository.save(WorkflowTask.builder().workflow(w2).title("Send welcome email")
                .status(WorkflowTask.TaskStatus.COMPLETED).priority(Workflow.Priority.HIGH)
                .assignee(employee2).createdBy(employee2)
                .dueDate(LocalDateTime.now().minusDays(2)).build());
            taskRepository.save(WorkflowTask.builder().workflow(w2).title("Setup workstation & accounts")
                .status(WorkflowTask.TaskStatus.IN_PROGRESS).priority(Workflow.Priority.HIGH)
                .assignee(admin).createdBy(employee2)
                .dueDate(LocalDateTime.now().plusDays(1)).build());
            taskRepository.save(WorkflowTask.builder().workflow(w2).title("Schedule orientation meeting")
                .status(WorkflowTask.TaskStatus.TODO).priority(Workflow.Priority.MEDIUM)
                .assignee(employee2).createdBy(employee2)
                .dueDate(LocalDateTime.now().plusDays(3)).build());

            // Workflow 3 - Budget Approval
            Workflow w3 = Workflow.builder()
                .name("Q2 Budget Approval").description("Quarterly budget review and approval process")
                .status(Workflow.Status.PENDING_APPROVAL).priority(Workflow.Priority.CRITICAL)
                .createdBy(admin).owner(admin)
                .dueDate(LocalDateTime.now().plusDays(1)).category("Finance")
                .completionPercentage(80).build();
            workflowRepository.save(w3);

            // Workflow 4 - Completed
            Workflow w4 = Workflow.builder()
                .name("Annual Compliance Review").description("Yearly compliance documentation and sign-off")
                .status(Workflow.Status.COMPLETED).priority(Workflow.Priority.HIGH)
                .createdBy(manager).owner(manager)
                .dueDate(LocalDateTime.now().minusDays(5)).category("Legal")
                .completionPercentage(100).build();
            workflowRepository.save(w4);

            // Workflow 5 - Draft
            Workflow w5 = Workflow.builder()
                .name("Vendor Contract Renewal").description("Review and renew vendor service agreements")
                .status(Workflow.Status.DRAFT).priority(Workflow.Priority.LOW)
                .createdBy(manager).owner(manager)
                .dueDate(LocalDateTime.now().plusDays(30)).category("Procurement")
                .completionPercentage(0).build();
            workflowRepository.save(w5);

            // Notifications
            notificationRepository.save(Notification.builder()
                .recipient(manager).title("Approval Required")
                .message("Invoice Approval Process is waiting for your approval at Step 2.")
                .type(Notification.NotificationType.APPROVAL_NEEDED)
                .workflowId(w1.getId()).build());

            notificationRepository.save(Notification.builder()
                .recipient(admin).title("Deadline Approaching")
                .message("Q2 Budget Approval is due tomorrow. Please take action.")
                .type(Notification.NotificationType.DEADLINE_REMINDER)
                .workflowId(w3.getId()).build());

            notificationRepository.save(Notification.builder()
                .recipient(employee1).title("Task Assigned")
                .message("You have been assigned: Cross-check vendor details in Invoice Approval Process.")
                .type(Notification.NotificationType.TASK_ASSIGNED)
                .workflowId(w1.getId()).build());

            notificationRepository.save(Notification.builder()
                .recipient(employee2).title("Workflow Completed")
                .message("Annual Compliance Review has been successfully completed.")
                .type(Notification.NotificationType.SUCCESS)
                .workflowId(w4.getId()).build());

            System.out.println("\n========================================");
            System.out.println("  WORKFLOW SYSTEM - DEMO CREDENTIALS");
            System.out.println("========================================");
            System.out.println("  Admin:    admin / admin123");
            System.out.println("  Manager:  manager / manager123");
            System.out.println("  Employee: john / john123");
            System.out.println("  Employee: sarah / sarah123");
            System.out.println("  Viewer:   viewer / viewer123");
            System.out.println("========================================\n");
        };
    }
}
