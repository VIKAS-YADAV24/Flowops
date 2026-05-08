package com.workflow.service;

import com.workflow.entity.Notification;
import com.workflow.entity.User;
import com.workflow.repository.NotificationRepository;
import com.workflow.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;
    private final SimpMessagingTemplate messagingTemplate;

    public void sendNotification(Long recipientId, String title, String message,
                                  Notification.NotificationType type, Long workflowId, Long taskId) {
        userRepository.findById(recipientId).ifPresent(user -> {
            Notification notification = Notification.builder()
                .recipient(user).title(title).message(message)
                .type(type).workflowId(workflowId).taskId(taskId).build();
            notification = notificationRepository.save(notification);

            // Push via WebSocket
            messagingTemplate.convertAndSendToUser(
                user.getUsername(), "/queue/notifications",
                Map.of(
                    "id", notification.getId(),
                    "title", title,
                    "message", message,
                    "type", type.name(),
                    "createdAt", notification.getCreatedAt().toString()
                )
            );
        });
    }

    public List<Notification> getUserNotifications(User user) {
        return notificationRepository.findByRecipientOrderByCreatedAtDesc(user);
    }

    public List<Notification> getUnreadNotifications(User user) {
        return notificationRepository.findByRecipientAndReadFalseOrderByCreatedAtDesc(user);
    }

    public long getUnreadCount(User user) {
        return notificationRepository.countByRecipientAndReadFalse(user);
    }

    @Transactional
    public void markAsRead(Long notificationId, User user) {
        notificationRepository.findById(notificationId).ifPresent(n -> {
            if (n.getRecipient().getId().equals(user.getId())) {
                n.setRead(true);
                notificationRepository.save(n);
            }
        });
    }

    @Transactional
    public void markAllAsRead(User user) {
        List<Notification> unread = notificationRepository
            .findByRecipientAndReadFalseOrderByCreatedAtDesc(user);
        unread.forEach(n -> n.setRead(true));
        notificationRepository.saveAll(unread);
    }
}
