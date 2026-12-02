package com.example.knowledge_sharing.exercise.factory.notification;

public class NotificationSimpleFactory {
    public static Notification create(String type) {
        if ("email".equals(type)) return new EmailNotification();
        if ("sms".equals(type)) return new SmsNotification();
        if ("push".equals(type)) return new PushNotification();
        throw new IllegalArgumentException("Unknown type: " + type);
    }
}
