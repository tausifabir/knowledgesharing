package com.example.knowledge_sharing.exercise.factory.notification;

public class SendGridEmailNotification implements Notification {
    @Override
    public String send(String to, String message) {
        return "Email via SendGrid to " + to + ": " + message;
    }
}
