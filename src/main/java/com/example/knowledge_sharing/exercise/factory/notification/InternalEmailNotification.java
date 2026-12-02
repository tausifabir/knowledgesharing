package com.example.knowledge_sharing.exercise.factory.notification;

public class InternalEmailNotification implements Notification {
    @Override
    public String send(String to, String message) {
        return "Email via Internal Mail Server to " + to + ": " + message;
    }
}
