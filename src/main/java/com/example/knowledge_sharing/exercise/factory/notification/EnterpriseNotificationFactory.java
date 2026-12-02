package com.example.knowledge_sharing.exercise.factory.notification;

public class EnterpriseNotificationFactory implements NotificationFactory {
    @Override
    public Notification createEmail() {
        return new SendGridEmailNotification();
    }

    @Override
    public Notification createSms() {
        return new TwilioSmsNotification();
    }

    @Override
    public Notification createPush() {
        return new FirebasePushNotification();
    }
}
