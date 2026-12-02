package com.example.knowledge_sharing.exercise.factory.notification;

public class TwilioSmsNotification implements Notification {
    @Override
    public String send(String to, String message) {
        return "SMS via Twilio to " + to + ": " + message;
    }
}
