import dotenv from "dotenv"
dotenv.config()
import app from "./app.js"
import { connectDB } from './config/database.js'
import { connectRabbitMQ } from "./config/rabbitmq.js"
const PORT = process.env.PORT || 4002

const startServer = async () => {
  await connectRabbitMQ()
  await connectDB()
  app.listen(PORT, () => {
    console.log(`Payment Service running on port ${PORT}`)
  })
}

startServer()
