import { NextResponse } from "next/server";

/**
 * POST /api/payment/create-intent
 * Creates a Stripe PaymentIntent for the given amount.
 * Uses Stripe TEST keys — no real money is charged.
 */
export async function POST(request) {
    try {
        const { amount } = await request.json();

        if (!amount || amount <= 0) {
            return NextResponse.json({ error: "Invalid amount" }, { status: 400 });
        }

        // Stripe test secret key — replace with your own from https://dashboard.stripe.com/test/apikeys
        const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY || "sk_test_REPLACE_WITH_YOUR_TEST_KEY";

        const stripe = require("stripe")(STRIPE_SECRET_KEY);

        const paymentIntent = await stripe.paymentIntents.create({
            amount: Math.round(amount), // amount in smallest currency unit (paise for INR, cents for USD)
            currency: "usd",
            automatic_payment_methods: { enabled: true },
        });

        return NextResponse.json({ clientSecret: paymentIntent.client_secret });
    } catch (error) {
        console.error("POST /api/payment/create-intent error:", error);
        return NextResponse.json(
            { error: error.message || "Failed to create payment intent" },
            { status: 500 }
        );
    }
}
