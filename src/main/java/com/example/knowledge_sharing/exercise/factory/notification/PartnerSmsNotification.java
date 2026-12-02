package com.example.knowledge_sharing.exercise.factory.notification;

public class PartnerSmsNotification implements Notification {
    @Override
    public String send(String to, String message) {
        return "SMS via Partner to " + to + ": " + message;
    }
}
