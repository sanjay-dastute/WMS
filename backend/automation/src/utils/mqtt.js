
const mqtt = require('mqtt');
const { Robot } = require('../models/Automation');

let client = null;

const connectMQTT = () => {
    const brokerUrl = process.env.MQTT_URL || 'mqtt://localhost:1883';
    console.log(`[Automation] Connecting to MQTT Broker: ${brokerUrl}`);

    client = mqtt.connect(brokerUrl);

    client.on('connect', () => {
        console.log('[Automation] MQTT Connected ✅');

        // Subscribe to all robot telemetry
        client.subscribe('robots/+/telemetry', (err) => {
            if (!err) console.log('[Automation] Subscribed to telemetry updates');
        });
    });

    client.on('message', async (topic, message) => {
        // Topic: robots/{robotId}/telemetry
        // Payload: { batteryLevel: 80, status: 'Idle', location: 'A-01' }
        try {
            const topicParts = topic.split('/');
            const robotId = topicParts[1];
            const data = JSON.parse(message.toString());

            console.log(`[MQTT] Update from ${robotId}:`, data);

            // Update Database
            await Robot.findOneAndUpdate(
                { robotId: robotId },
                {
                    $set: {
                        batteryLevel: data.batteryLevel,
                        status: data.status,
                        location: data.location,
                        lastSeen: new Date()
                    }
                }
            );

        } catch (e) {
            console.error('[MQTT] Failed to process message:', e.message);
        }
    });

    client.on('error', (err) => {
        console.error('[Automation] MQTT Error:', err.message);
    });
};

const publishCommand = (robotId, command) => {
    if (client && client.connected) {
        const topic = `robots/${robotId}/command`;
        client.publish(topic, JSON.stringify(command));
        console.log(`[MQTT] Sent command to ${topic}`);
    } else {
        console.warn('[Automation] MQTT not connected. Command buffered/dropped.');
    }
};

module.exports = { connectMQTT, publishCommand };
