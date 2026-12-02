package com.example.knowledge_sharing.exercise.factory.notification;

public class InternalPushNotification implements Notification {
    @Override
    public String send(String to, String message) {
        return "Push via Internal Push Server to " + to + ": " + message;
    }
}
