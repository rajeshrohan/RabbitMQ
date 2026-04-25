const amqplib = require("amqplib");

const QUEUE_NAME = "demo_queue";

async function consumer() {
  // STEP 1 & 2: Same as producer — connect and create a channel
  const connection = await amqplib.connect("amqp://localhost");
  const channel = await connection.createChannel();

  // STEP 3: Assert the same queue
  // Both producer and consumer assert the queue — safe to call from both sides
  // must use the same options (durable: true) otherwise RabbitMQ throws an error
  await channel.assertQueue(QUEUE_NAME, { durable: true });

  console.log(`[Consumer] Waiting for messages in "${QUEUE_NAME}". Press CTRL+C to exit.`);

  // STEP 4: Start consuming
  // channel.consume() registers a callback — MQ calls  whenever a message arrives
  // The consumer process stays alive and keeps listening (it does NOT exit)
  channel.consume(QUEUE_NAME, (message) => {
    if (message !== null) {
      // message.content is a Buffer — convert it back to a string with toString()
      const text = message.content.toString();
      console.log(`[Consumer] Received: "${text}"`);

      // STEP 5: Acknowledge the message (ACK)
      // critical — you must tell RabbitMQ "I received and processed this message"
      // Until you ACK, RabbitMQ thinks the message is still being processed
      // If consumer crashes before ACKing, MQ re-queues the message automatically
      channel.ack(message);
    }
  });
}

consumer().catch(console.error);
