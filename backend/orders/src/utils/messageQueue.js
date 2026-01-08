const amqp = require('amqplib');

let channel = null;
const RABBIT_URL = process.env.RABBITMQ_URL || 'amqp://rabbitmq';

const connectQueue = async () => {
    try {
        const connection = await amqp.connect(RABBIT_URL);
        channel = await connection.createChannel();
        await channel.assertExchange('wms_events', 'topic', { durable: true });
        console.log('[RabbitMQ] Connected and Exchange Asserted');
    } catch (error) {
        console.error('[RabbitMQ] Connection Failed', error);
        // Retry logic should go here
    }
};

const publishEvent = (routingKey, message) => {
    if (!channel) {
        console.error('[RabbitMQ] Channel not ready');
        return;
    }
    channel.publish('wms_events', routingKey, Buffer.from(JSON.stringify(message)));
    console.log(`[RabbitMQ] Published: ${routingKey}`);
};

module.exports = { connectQueue, publishEvent };
