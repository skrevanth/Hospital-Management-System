
package com.jsp.hospital_management.mapper;

import com.jsp.hospital_management.Dto.NotificationResponseDto;
import com.jsp.hospital_management.entity.Notification;

public class NotificationMapper {

    public static NotificationResponseDto toDto(Notification notification) {

        if (notification == null) {
            return null;
        }

        return new NotificationResponseDto(
                notification.getNotificationId(),
                notification.getTitle(),
                notification.getMessage(),
                notification.getNotificationType(),
                notification.getCreatedAt(),
                notification.isReadStatus(),
                notification.getUser().getId()
        );
    }
}
