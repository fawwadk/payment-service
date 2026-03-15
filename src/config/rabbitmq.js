import amqp from "amqplib"

const RABBITMQ_URL = process.env.RABBITMQ_URL || "amqp://localhost"

let channel = null

export const connectRabbitMQ = async () => {
  const connection = await amqp.connect(RABBITMQ_URL)
  channel = await connection.createChannel()

  // Exchange for events
  await channel.assertExchange("PAYMENT_EVENTS", "topic", {
    durable: true,
  })

  console.log("RabbitMQ connected")
}

export const getChannel = () => {
  if (!channel) {
    throw new Error("RabbitMQ channel not initialized")
  }
  return channel
}
