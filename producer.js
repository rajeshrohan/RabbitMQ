const amqplib = require("amqplib");

const QUEUE_NAME = "demo_queue";

async function producer() {
  // STEP 1: Connect to RabbitMQ server
  // amqp://localhost is the default address RabbitMQ listens on (port 5672)
  const connection = await amqplib.connect("amqp://localhost");

  // STEP 2: Create a Channel
  // A channel is a virtual lane inside your connection.
  // All actual work (declaring queues, publishing) happens on a channel
  const channel = await connection.createChannel();

  // STEP 3: Assert (declare) a Queue
  // assertQueue means: "make sure this queue exists, create it if it doesn't"
  // { durable: true } means the queue survives a RabbitMQ restart 

  await channel.assertQueue(QUEUE_NAME, { durable: true });

  // STEP 4: Publish a message
  // sendToQueue sends a message to the queue by name
  // The message must be a Buffer (raw bytes)
  const message = "Hello from Producer! 👋";
  channel.sendToQueue(QUEUE_NAME, Buffer.from(message));

  console.log(`[Producer] Sent: "${message}"`);

  // STEP 5: Close the channel and connection
  // Wait a tiny bit before closing till message be flushed to the server
  setTimeout(async () => {
    await channel.close();
    await connection.close();
    console.log("[Producer] Connection closed.");
  }, 500);
}

producer().catch(console.error);
