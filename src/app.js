import express from "express"
import cors from "cors"
import bodyParser from "body-parser";

import paymentRoutes from "./routes/payment.routes.js"
import internalPaymentRoutes from "./routes/internal/paymentInternal.routes.js";
import { handleWebhook } from "./controllers/payment.controller.js";

const app = express()

app.use(cors())



// Stripe webhook
app.post(
  "/api/payments/webhook",
  bodyParser.raw({ type: "application/json" }),
  handleWebhook
)
//For Normal APIs JSON parser
app.use(express.json()) 
// Public routes
app.use("/api/payments", paymentRoutes)

// Internal routes (for saga / orchestrator)
app.use("/internal/payments", internalPaymentRoutes);

app.get("/health", (req, res) => {
  res.send("Payment Service running")
})

export default app
