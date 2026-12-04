import Stripe from "stripe";
import { NextRequest, NextResponse } from "next/server";
import { createTransaction } from "@/lib/actions/transaction.actions";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(req: NextRequest) {
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

    if (!webhookSecret) {
        console.error("Missing STRIPE_WEBHOOK_SECRET");
        return new Response("Webhook Configuration Error", { status: 500 });
    }

    const body = await req.text();
    const signature = req.headers.get("stripe-signature");

    if (!signature) {
        return new Response("Missing stripe-signature header", {
            status: 400,
        });
    }

    let event: Stripe.Event;

    try {
        event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
    } catch (error) {
        console.error("Stripe Signature Verification failed:", error);

        return new Response("Invalid Signature", {
            status: 400,
        });
    }

    if (
        event.type === "checkout.session.completed" ||
        event.type === "checkout.session.async_payment_succeeded"
    ) {
        const session = event.data.object as Stripe.Checkout.Session;

        if (session.payment_status !== "paid") {
            return NextResponse.json({
                message: "Payment Not Completed Yet",
            });
        }

        const buyerId = session.metadata?.buyerId;
        const plan = session.metadata?.plan;
        const credits = Number(session.metadata?.credits);

        if (
            !buyerId ||
            !plan ||
            !Number.isInteger(credits) ||
            credits <= 0 ||
            !session.amount_total ||
            session.amount_total <= 0
        ) {
            console.error("Invalid Checkout Metadata:", session.id);

            return new Response("Invalid Checkout Metadata", {
                status: 400,
            });
        }

        try {
            const newTransaction = await createTransaction({
                stripeId: session.id,
                amount: session.amount_total,
                plan,
                credits,
                buyerId,
            });

            return NextResponse.json({
                message: "Payment Fulfilled Successfully",
                transaction: newTransaction,
            });
        } catch (error) {
            console.error("Stripe Fulfillment Failed:", error);

            return new Response("Fulfillment Failed", {
                status: 500,
            });
        }
    }

    return new Response("Event Received", {
        status: 200,
    });
}
