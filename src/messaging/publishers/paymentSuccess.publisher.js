import { getChannel } from "../../config/rabbitmq.js"

export const publishPaymentSuccess = async ({ orderId, paymentId, amount }) => {

  try {

    const channel = getChannel()

    if (!channel) {
      console.error("RabbitMQ channel not available")
      return
    }

    const exchange = "PAYMENT_EVENTS"
    const routingKey = "payment.success"

    const event = {
      eventType: "PAYMENT_SUCCESS",
      version: 1,
      occurredAt: new Date().toISOString(),
      data: {
        orderId,
        paymentId,
        amount
      }
    }

    await channel.assertExchange(exchange, "topic", { durable: true })

    channel.publish(
      exchange,
      routingKey,
      Buffer.from(JSON.stringify(event)),
      { persistent: true }
    )

    console.log("PAYMENT_SUCCESS event published:", event.data)

  } catch (error) {

    console.error("Failed to publish PAYMENT_SUCCESS event:", error)

  }

}