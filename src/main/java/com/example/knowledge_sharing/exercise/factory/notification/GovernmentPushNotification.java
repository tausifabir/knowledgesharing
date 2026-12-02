package com.example.knowledge_sharing.exercise.factory.notification;

public class GovernmentPushNotification implements Notification {
    @Override
    public String send(String to, String message) {
        return "Push via Government Push Gateway to " + to + ": " + message;
    }
}
