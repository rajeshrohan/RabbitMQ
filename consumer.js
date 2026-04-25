const amqplib = require("amqplib");

const QUEUE_NAME = "demo_queue";

async function consumer() {
  const connection = await amqplib.connect("amqp://localhost");
  const channel = await connection.createChannel();
  await channel.assertQueue(QUEUE_NAME, { durable: true });

  console.log(`[Consumer] Waiting for messages in "${QUEUE_NAME}".`);

  channel.consume(QUEUE_NAME, (message) => {
    if (message !== null) {
      // message is RabbitMQ wrapper over buffer. 
      const text = message.content.toString();  // string 
      const order = JSON.parse(text);           // object 
      console.log("[Consumer] Received order: \n ", order);

      channel.ack(message); 
      // if ack done, delete from queue. 
      // if not, stay in queue, later again consume.  
      // This is how RabbitMQ guarantees zero message loss.
    }
  });
}

consumer().catch(console.error);
