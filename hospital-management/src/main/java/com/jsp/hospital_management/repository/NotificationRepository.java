
package com.jsp.hospital_management.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.jsp.hospital_management.entity.Notification;
import com.jsp.hospital_management.entity.User;

public interface NotificationRepository
        extends JpaRepository<Notification, Long> {

    List<Notification> findByUser(User user);

    List<Notification> findByUserAndReadStatusFalse(User user);
}
