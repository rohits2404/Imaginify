"use server";

import { revalidatePath } from "next/cache";
import { eq, sql } from "drizzle-orm";
import { db } from "../db";
import { users, type NewUser } from "../db/schema";
import { handleError } from "../utils";

export async function createUser(user: NewUser) {
    try {
        const [newUser] = await db.insert(users).values(user).returning();

        return newUser;
    } catch (error) {
        handleError(error);
    }
}

export async function getUserById(clerkId: string) {
    try {
        const user = await db.query.users.findFirst({
            where: { clerkId },
        });

        if (!user) throw new Error("User Not Found");

        return user;
    } catch (error) {
        handleError(error);
    }
}

export async function updateUser(clerkId: string, user: Partial<NewUser>) {
    try {
        const [updatedUser] = await db
            .update(users)
            .set(user)
            .where(eq(users.clerkId, clerkId))
            .returning();

        if (!updatedUser) throw new Error("User Update Failed");

        return updatedUser;
    } catch (error) {
        handleError(error);
    }
}

export async function deleteUser(clerkId: string) {
    try {
        const [deletedUser] = await db
            .delete(users)
            .where(eq(users.clerkId, clerkId))
            .returning();

        if (!deletedUser) throw new Error("User Not Found");

        revalidatePath("/");

        return deletedUser;
    } catch (error) {
        handleError(error);
    }
}

export async function updateCredits(userId: string, creditFee: number) {
    try {
        const [updatedUserCredits] = await db
            .update(users)
            .set({ creditBalance: sql`${users.creditBalance} + ${creditFee}` })
            .where(eq(users.id, userId))
            .returning();

        if (!updatedUserCredits) throw new Error("User Credits Update Failed");

        return updatedUserCredits;
    } catch (error) {
        handleError(error);
    }
}
