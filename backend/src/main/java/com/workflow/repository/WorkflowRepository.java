package com.workflow.repository;

import com.workflow.entity.Workflow;
import com.workflow.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface WorkflowRepository extends JpaRepository<Workflow, Long> {
    List<Workflow> findByCreatedBy(User user);
    List<Workflow> findByOwner(User owner);
    List<Workflow> findByStatus(Workflow.Status status);
    List<Workflow> findByPriority(Workflow.Priority priority);

    @Query("SELECT w FROM Workflow w WHERE w.createdBy = :user OR w.owner = :user")
    List<Workflow> findByCreatedByOrOwner(@Param("user") User user);

    @Query("SELECT w FROM Workflow w JOIN w.tasks t WHERE t.assignee = :user")
    List<Workflow> findByTaskAssignee(@Param("user") User user);

    @Query("SELECT COUNT(w) FROM Workflow w WHERE w.status = :status")
    long countByStatus(@Param("status") Workflow.Status status);

    @Query("SELECT w FROM Workflow w WHERE LOWER(w.name) LIKE LOWER(CONCAT('%', :query, '%')) OR LOWER(w.description) LIKE LOWER(CONCAT('%', :query, '%'))")
    List<Workflow> searchWorkflows(@Param("query") String query);
}
