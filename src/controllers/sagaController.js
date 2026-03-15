import stripe from '../stripe/stripe.js'
import { Payment } from '../models/payment.js'

export const refundPayment = async (req, res) => {
  
  const { paymentId, amount } = req.body;

  console.log("STEP1:refundPayment",paymentId, amount)
  try {
    const payment = await Payment.findOne({
      where: {paymentId}
    });
    if (!payment) return res.status(404).json({ message: 'Payment not found' });

    console.log("STEP2:payment")
 
   
    // Call Stripe refund API here
    
    stripe.refunds.create({ payment_intent: paymentId, amount });

    payment.status = 'REFUNDED';

    await payment.save();

    res.json({ success: true, message: 'Payment refunded successfully' });
  } catch (err) {
     console.error("Stripe refund error:");

  console.error("Type:", err.type);
  console.error("Message:", err.message);
  console.error("Code:", err.code);
  console.error("StatusCode:", err.statusCode);

  console.error("Full Error:", err);
    res.status(500).json({ success: false, message: 'Refund failed' });
  }
};