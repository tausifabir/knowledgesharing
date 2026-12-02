package com.example.knowledge_sharing;

import com.example.knowledge_sharing.exercise.factory.notification.*;
import org.junit.jupiter.api.Test;

import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

class NotificationPatternTests {
    private final PatternController controller = new PatternController();

    @Test
    void simpleFactorySelectsByType() {
        assertTrue(NotificationSimpleFactory.create("email") instanceof EmailNotification);
        assertTrue(NotificationSimpleFactory.create("sms") instanceof SmsNotification);
        assertTrue(NotificationSimpleFactory.create("push") instanceof PushNotification);
        assertThrows(IllegalArgumentException.class, () -> NotificationSimpleFactory.create("unknown"));
    }

    @Test
    void abstractFactoryKeepsFamiliesTogether() {
        NotificationFactory enterprise = new EnterpriseNotificationFactory();
        assertTrue(enterprise.createEmail() instanceof SendGridEmailNotification);
        assertTrue(enterprise.createSms() instanceof TwilioSmsNotification);
        assertTrue(enterprise.createPush() instanceof FirebasePushNotification);

        NotificationFactory government = new GovernmentNotificationFactory();
        assertTrue(government.createEmail() instanceof GovernmentEmailNotification);
        assertTrue(government.createSms() instanceof GovernmentSmsNotification);
        assertTrue(government.createPush() instanceof GovernmentPushNotification);

        NotificationFactory internal = new InternalNotificationFactory();
        assertTrue(internal.createEmail() instanceof InternalEmailNotification);

        // Partner can be added without changing the client interface.
        NotificationFactory partner = new PartnerNotificationFactory();
        assertTrue(partner.createEmail() instanceof PartnerEmailNotification);
        assertTrue(partner.createSms() instanceof PartnerSmsNotification);
        assertTrue(partner.createPush() instanceof PartnerPushNotification);

        String matching = NotificationFactory.sendMatchingSet(enterprise, "a@b.com", "Hi");
        assertTrue(matching.contains("SendGrid"));
        assertTrue(matching.contains("Twilio"));
        assertTrue(matching.contains("Firebase"));
    }

    @Test
    void controllerExposesBothPatterns() {
        var single = controller.run("notification-factory", Map.of("type", "email", "to", "a@b.com", "message", "Hi"));
        assertTrue(single.output().get("Product").toString().contains("Email"));

        var family = controller.run("notification-abstract-factory", Map.of("type", "enterprise", "to", "a@b.com", "message", "Hi"));
        assertEquals("EnterpriseNotificationFactory", family.output().get("Factory"));
        assertTrue(family.output().get("Matching set").toString().contains("SendGrid"));

        var gov = controller.run("notification-abstract-factory", Map.of("platform", "government"));
        assertEquals("GovernmentNotificationFactory", gov.output().get("Factory"));

        assertThrows(IllegalArgumentException.class,
                () -> controller.run("notification-factory", Map.of("type", "unknown")));
        assertThrows(IllegalArgumentException.class,
                () -> controller.run("notification-abstract-factory", Map.of("type", "unknown")));
    }
}
