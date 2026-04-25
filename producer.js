const amqplib = require("amqplib");

const QUEUE_NAME = "demo_queue";

async function producer() {

  const connection = await amqplib.connect("amqp://localhost:5672");
  const channel = await connection.createChannel();
  await channel.assertQueue(QUEUE_NAME, { durable: true });

  const message = { id : 101, item : "laptop" } 
  // sendToQueue accepts buffer only.
  // buffer accepts string only.  

  channel.sendToQueue(QUEUE_NAME, Buffer.from(JSON.stringify(message)));
  console.log("[Producer] Sent: ", message);

  setTimeout(async () => {
    await channel.close();
    await connection.close();
    console.log("[Producer] Connection closed.");
  }, 500);
}

producer().catch(console.error);
