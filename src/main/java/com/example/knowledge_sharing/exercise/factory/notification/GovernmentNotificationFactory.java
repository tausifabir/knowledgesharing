package com.example.knowledge_sharing.exercise.factory.notification;

public class GovernmentNotificationFactory implements NotificationFactory {
    @Override
    public Notification createEmail() {
        return new GovernmentEmailNotification();
    }

    @Override
    public Notification createSms() {
        return new GovernmentSmsNotification();
    }

    @Override
    public Notification createPush() {
        return new GovernmentPushNotification();
    }
}
