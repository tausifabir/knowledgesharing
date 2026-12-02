package com.example.knowledge_sharing.exercise.factory.notification;

public class EmailNotification implements Notification {
    @Override
    public String send(String to, String message) {
        return "Email to " + to + ": " + message;
    }
}
