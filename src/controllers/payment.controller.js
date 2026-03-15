import stripe from '../stripe/stripe.js'
import { Payment } from '../models/payment.js'
import { getOrderAmount } from '../services/orderClient.js'
import { publishPaymentEvent } from '../events/publishPaymentEvent.js'

export const createPaymentIntent = async (req, res) => {
  try {
    const { orderId } = req.body
    console.log('STEP1:createPaymentIntent', req.body)
    if (!orderId) {
      return res.status(400).json({
        success: false,
        message: 'orderId required',
      })
    }

    // HTTP call → Order service
    // Retry logic for fetching amount
    let amount
    const MAX_RETRIES = 3

    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
      try {
        amount = await getOrderAmount(orderId)
        if (amount) break
      } catch (err) {
        console.log(`Attempt ${attempt} failed to fetch order amount`)
        if (attempt === MAX_RETRIES) throw err
      }

      // small delay before retry
      await new Promise((resolve) => setTimeout(resolve, 500))
    }

    console.log('STEP2:amount', amount)

    if (!amount) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order amount',
      })
    }

    const amountInteger = Math.round(amount * 100) // integer for Stripe

    const paymentIntent = await stripe.paymentIntents.create(
      {
        amount: amountInteger,
        currency: 'INR',
        metadata: { orderId },
      },
      {
        idempotencyKey: orderId,
      },
    )

    res.json({
      clientSecret: paymentIntent.client_secret,
    })
  } catch (error) {
    console.error('Stripe error:', error)
    res.status(500).json({ error: error.message })
  }
}

export const handleWebhook = async (req, res) => {
  console.log('STEP 1: Webhook received')

  const sig = req.headers['stripe-signature']
  let event

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET,
    )
  } catch (err) {
    console.error('Webhook signature verification failed', err.message)
    return res.status(400).send(`Webhook Error: ${err.message}`)
  }

  const paymentObject = event.data.object
  const orderId = paymentObject.metadata?.orderId || null

  try {
    // -----------------------------
    // IDEMPOTENCY CHECK
    // -----------------------------
    const existingPayment = await Payment.findOne({
      where: { paymentId: paymentObject.id },
    })

    if (existingPayment) {
      console.log(`Payment already processed: ${paymentObject.id}`)

      // acknowledge webhook so Stripe stops retrying
      return res.status(200).json({
        received: true,
        message: 'Payment already processed',
      })
    }

    console.log('STEP 2: event.type =', event.type)
    console.log("STEP 3: paymentId =", paymentObject.id)
    // -----------------------------
    // PAYMENT SUCCESS
    // -----------------------------
    if (event.type === 'payment_intent.succeeded') {
      await Payment.create({
        paymentId: paymentObject.id,
        orderId: orderId,
        amount: paymentObject.amount,
        currency: paymentObject.currency,
        status: 'SUCCESS',
        paymentMethod: paymentObject.payment_method_types?.[0] || 'card',
      })

      console.log('Payment SUCCESS saved:', paymentObject.id)

      // Publish saga event
      await publishPaymentEvent({
        eventType: 'PAYMENT_COMPLETED',
        sagaId: crypto.randomUUID(),
        orderId: orderId,
        paymentId: paymentObject.id,
        amount: paymentObject.amount,
      })

      console.log('PAYMENT_COMPLETED event published')
    }

    // -----------------------------
    // PAYMENT FAILED
    // -----------------------------
    if (
      event.type === 'payment_intent.payment_failed' ||
      event.type === 'charge.failed'
    ) {
      await Payment.create({
        paymentId: paymentObject.id,
        orderId: orderId,
        amount: paymentObject.amount,
        currency: paymentObject.currency,
        status: 'FAILED',
        paymentMethod: paymentObject.payment_method_types?.[0] || 'card',
      })

      console.log('Payment FAILED saved:', paymentObject.id)

      // Publish saga event
      await publishPaymentEvent({
        eventType: 'PAYMENT_FAILED',
        sagaId: crypto.randomUUID(),
        orderId: orderId,
        paymentId: paymentObject.id,
      })

      console.log('PAYMENT_FAILED event published')
    }
  } catch (dbErr) {
    console.error('Database error:', dbErr)
    return res.status(500).send('Database error')
  }

  res.json({ received: true })
}
