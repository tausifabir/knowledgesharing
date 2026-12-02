package com.example.knowledge_sharing.exercise.factory.notification;

public interface NotificationFactory {
    Notification createEmail();
    Notification createSms();
    Notification createPush();

    static String sendMatchingSet(NotificationFactory factory, String to, String message) {
        return factory.createEmail().send(to, message)
                + " + " + factory.createSms().send(to, message)
                + " + " + factory.createPush().send(to, message);
    }
}
