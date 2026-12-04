"use server";

import { redirect } from "next/navigation";
import Stripe from "stripe";
import { sql } from "drizzle-orm";
import { db } from "../db";
import { transactions, users } from "../db/schema";
import { handleError } from "../utils";

type CheckoutTransactionParams = {
    plan: string;
    credits: number;
    amount: number;
    buyerId: string;
};

type CreateTransactionParams = {
    stripeId: string;
    amount: number;
    plan: string;
    credits: number;
    buyerId: string;
};

export async function checkoutCredits(transaction: CheckoutTransactionParams) {
    try {
        if (!process.env.STRIPE_SECRET_KEY) {
            throw new Error("Missing STRIPE_SECRET_KEY");
        }

        if (!process.env.NEXT_PUBLIC_SERVER_URL) {
            throw new Error("Missing NEXT_PUBLIC_SERVER_URL");
        }

        const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

        const amount = Math.round(Number(transaction.amount) * 100);

        if (!Number.isFinite(amount) || amount <= 0) {
            throw new Error("Invalid Checkout Amount");
        }

        if (!Number.isFinite(transaction.credits) || transaction.credits <= 0) {
            throw new Error("Invalid Credit Amount");
        }

        const session = await stripe.checkout.sessions.create({
            line_items: [
                {
                    price_data: {
                        currency: "usd",
                        unit_amount: amount,
                        product_data: {
                            name: transaction.plan,
                        },
                    },
                    quantity: 1,
                },
            ],
            metadata: {
                plan: transaction.plan,
                credits: String(transaction.credits),
                buyerId: transaction.buyerId,
            },
            mode: "payment",
            success_url: `${process.env.NEXT_PUBLIC_SERVER_URL}/profile`,
            cancel_url: `${process.env.NEXT_PUBLIC_SERVER_URL}/`,
        });

        if (!session.url) {
            throw new Error("Unable To Create Stripe Checkout URL");
        }

        redirect(session.url);
    } catch (error) {
        if (
            error &&
            typeof error === "object" &&
            "digest" in error &&
            typeof error.digest === "string" &&
            error.digest.startsWith("NEXT_REDIRECT")
        ) {
            throw error;
        }

        handleError(error);
        throw error;
    }
}

export async function createTransaction(transaction: CreateTransactionParams) {
    try {
        const { buyerId, ...values } = transaction;

        const [[newTransaction]] = await db.batch([
            db
                .insert(transactions)
                .values({
                    ...values,
                    buyerId,
                })
                .returning(),

            db
                .update(users)
                .set({
                    creditBalance: sql`${users.creditBalance} + ${transaction.credits}`,
                })
                .where(sql`${users.id} = ${buyerId}`),
        ]);

        if (!newTransaction) {
            throw new Error("Transaction Could Not Be Created");
        }

        return newTransaction;
    } catch (error) {
        handleError(error);
        throw error;
    }
}
