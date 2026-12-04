"use client";

import { checkoutCredits } from "@/lib/actions/transaction.actions";
import { loadStripe } from "@stripe/stripe-js";
import { useEffect } from "react";
import { toast } from "sonner";
import { Button } from "../ui/button";

export const Checkout = ({
    plan,
    amount,
    credits,
    buyerId,
}: {
    plan: string;
    amount: number;
    credits: number;
    buyerId: string;
}) => {
    useEffect(() => {
        loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);
    }, []);

    useEffect(() => {
        const query = new URLSearchParams(window.location.search);

        if (query.get("success")) {
            toast.success("Order Placed!", {
                description: "You Will Receive An Email Confirmation",
                duration: 5000,
                className: "success-toast",
            });
        }

        if (query.get("canceled")) {
            toast.error("Order Cancelled!", {
                description:
                    "Continue To Shop Around And Checkout When You're Ready",
                duration: 5000,
                className: "error-toast",
            });
        }
    }, []);

    const onCheckout = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        try {
            const transaction = {
                plan,
                amount,
                credits,
                buyerId,
            };

            await checkoutCredits(transaction);
        } catch (error) {
            console.error("FULL CHECKOUT ERROR:", error);

            toast.error(
                error instanceof Error ? error.message : "Checkout failed",
            );
        }
    };

    return (
        <form onSubmit={onCheckout}>
            <section>
                <Button
                    type="submit"
                    className="w-full rounded-full bg-purple-gradient bg-cover"
                >
                    Buy Credit
                </Button>
            </section>
        </form>
    );
};
