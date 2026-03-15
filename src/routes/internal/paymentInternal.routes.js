import express from "express";
import { refundPayment } from "../../controllers/sagaController.js";

const router = express.Router();

// Only internal orchestrator should call this
router.post("/refund", refundPayment);

export default router;