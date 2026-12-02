package com.example.knowledge_sharing.exercise.factory.notification;

public class FirebasePushNotification implements Notification {
    @Override
    public String send(String to, String message) {
        return "Push via Firebase to " + to + ": " + message;
    }
}
