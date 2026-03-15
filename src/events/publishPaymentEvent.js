import { getChannel } from "../config/rabbitmq.js";

export const publishPaymentEvent = async (event) => {
  try {
    const channel = await getChannel();

    const exchange = "payment.events";
    const routingKey = "payment.completed"; // must match saga binding

    // Ensure exchange exists
    await channel.assertExchange(exchange, "topic", {
      durable: true,
    });

    // Publish event
    channel.publish(
      exchange,
      routingKey,
      Buffer.from(JSON.stringify(event)),
      {
        persistent: true,
      }
    );

    console.log("Payment event published:", routingKey);
  } catch (error) {
    console.error("Error publishing payment event:", error);
  }
};