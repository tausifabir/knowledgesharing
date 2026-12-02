package com.example.knowledge_sharing.exercise.factory.notification;

public class SmsNotification implements Notification {
    @Override
    public String send(String to, String message) {
        return "SMS to " + to + ": " + message;
    }
}
