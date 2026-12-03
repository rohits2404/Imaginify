import { clerkClient } from "@clerk/nextjs/server";
import { verifyWebhook } from "@clerk/nextjs/webhooks";
import { NextRequest, NextResponse } from "next/server";
import { createUser, deleteUser, updateUser } from "@/lib/actions/user.actions";

export async function POST(req: NextRequest) {
    let evt;

    try {
        evt = await verifyWebhook(req);
    } catch (err) {
        console.error("Error Verifying Webhook:", err);
        return new Response("Error Verifying Webhook", { status: 400 });
    }

    const eventType = evt.type;

    if (evt.type === "user.created") {
        const {
            id,
            email_addresses,
            image_url,
            first_name,
            last_name,
            username,
        } = evt.data;

        const newUser = await createUser({
            clerkId: id,
            email: email_addresses[0].email_address,
            username: username!,
            firstName: first_name,
            lastName: last_name,
            photo: image_url,
        });

        if (newUser) {
            const client = await clerkClient();
            await client.users.updateUserMetadata(id, {
                publicMetadata: {
                    userId: newUser.id,
                },
            });
        }

        return NextResponse.json({ message: "OK", user: newUser });
    }

    if (evt.type === "user.updated") {
        const { id, image_url, first_name, last_name, username } = evt.data;

        const updatedUser = await updateUser(id, {
            firstName: first_name,
            lastName: last_name,
            username: username!,
            photo: image_url,
        });

        return NextResponse.json({ message: "OK", user: updatedUser });
    }

    if (evt.type === "user.deleted") {
        const deletedUser = await deleteUser(evt.data.id!);

        return NextResponse.json({ message: "OK", user: deletedUser });
    }

    console.log(`Webhook Received: ${eventType}`);

    return new Response("", { status: 200 });
}
