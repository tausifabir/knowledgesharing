package com.example.knowledge_sharing.exercise.factory.notification;

public class PushNotification implements Notification {
    @Override
    public String send(String to, String message) {
        return "Push to " + to + ": " + message;
    }
}
