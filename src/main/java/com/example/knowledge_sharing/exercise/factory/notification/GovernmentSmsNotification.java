package com.example.knowledge_sharing.exercise.factory.notification;

public class GovernmentSmsNotification implements Notification {
    @Override
    public String send(String to, String message) {
        return "SMS via Government SMS Gateway to " + to + ": " + message;
    }
}
