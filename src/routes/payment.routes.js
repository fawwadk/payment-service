import express from "express";
import bodyParser from "body-parser";
import { createPaymentIntent, handleWebhook } from "../controllers/payment.controller.js";

const router = express.Router();

// Normal route → JSON parse
router.post("/create-intent",express.json(), createPaymentIntent);

// Stripe webhook → raw body required
router.post(
  "/webhook",
  bodyParser.raw({ type: "application/json" }),
  handleWebhook
);

export default router;