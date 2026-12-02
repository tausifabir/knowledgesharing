package com.example.knowledge_sharing.exercise.factory.notification;

public class InternalSmsNotification implements Notification {
    @Override
    public String send(String to, String message) {
        return "SMS via Internal SMS Server to " + to + ": " + message;
    }
}
