package com.example.knowledge_sharing.exercise.factory.notification;

public class PartnerPushNotification implements Notification {
    @Override
    public String send(String to, String message) {
        return "Push via Partner to " + to + ": " + message;
    }
}
