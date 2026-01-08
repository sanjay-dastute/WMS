const amqp = require('amqplib');

let channel = null;
const RABBIT_URL = process.env.RABBITMQ_URL || 'amqp://rabbitmq';

const connectQueue = async (serviceName, bindings, onMessage) => {
    try {
        const connection = await amqp.connect(RABBIT_URL);
        channel = await connection.createChannel();
        await channel.assertExchange('wms_events', 'topic', { durable: true });

        // Unique Queue for this service
        const q = await channel.assertQueue(`${serviceName}_queue`, { durable: true });

        // Bind to topics
        for (const key of bindings) {
            await channel.bindQueue(q.queue, 'wms_events', key);
        }

        channel.consume(q.queue, (msg) => {
            if (msg !== null) {
                const content = JSON.parse(msg.content.toString());
                const routingKey = msg.fields.routingKey;
                onMessage(routingKey, content);
                channel.ack(msg);
            }
        });

        console.log(`[RabbitMQ] ${serviceName} Subscribed to ${bindings.join(', ')}`);
    } catch (error) {
        console.error('[RabbitMQ] Connection Failed', error);
    }
};

module.exports = { connectQueue };
