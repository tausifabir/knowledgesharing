package com.example.knowledge_sharing.exercise.factory.notification;

public class GovernmentEmailNotification implements Notification {
    @Override
    public String send(String to, String message) {
        return "Email via Government Email Gateway to " + to + ": " + message;
    }
}
