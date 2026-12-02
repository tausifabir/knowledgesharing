package com.example.knowledge_sharing.exercise.factory.notification;

public class PartnerNotificationFactory implements NotificationFactory {
    @Override
    public Notification createEmail() {
        return new PartnerEmailNotification();
    }

    @Override
    public Notification createSms() {
        return new PartnerSmsNotification();
    }

    @Override
    public Notification createPush() {
        return new PartnerPushNotification();
    }
}
