package com.example.knowledge_sharing.exercise.factory.notification;

public class InternalNotificationFactory implements NotificationFactory {
    @Override
    public Notification createEmail() {
        return new InternalEmailNotification();
    }

    @Override
    public Notification createSms() {
        return new InternalSmsNotification();
    }

    @Override
    public Notification createPush() {
        return new InternalPushNotification();
    }
}
