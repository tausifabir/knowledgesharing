package com.example.knowledge_sharing.exercise.factory.notification;

public class PartnerEmailNotification implements Notification {
    @Override
    public String send(String to, String message) {
        return "Email via Partner to " + to + ": " + message;
    }
}
