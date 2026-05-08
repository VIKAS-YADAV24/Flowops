package com.workflow.repository;

import com.workflow.entity.WorkflowTask;
import com.workflow.entity.User;
import com.workflow.entity.Workflow;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface WorkflowTaskRepository extends JpaRepository<WorkflowTask, Long> {
    List<WorkflowTask> findByAssignee(User assignee);
    List<WorkflowTask> findByWorkflow(Workflow workflow);
    List<WorkflowTask> findByStatus(WorkflowTask.TaskStatus status);
    List<WorkflowTask> findByAssigneeAndStatus(User assignee, WorkflowTask.TaskStatus status);
    long countByAssigneeAndStatus(User assignee, WorkflowTask.TaskStatus status);
}
