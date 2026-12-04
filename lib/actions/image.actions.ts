"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, count, desc, eq, inArray } from "drizzle-orm";
import { v2 as cloudinary } from "cloudinary";

import { db } from "../db";
import { images, users, type NewImage } from "../db/schema";
import { handleError } from "../utils";

const authorColumns = {
    id: users.id,
    firstName: users.firstName,
    lastName: users.lastName,
    clerkId: users.clerkId,
};

type AddImageParams = {
    image: Omit<NewImage, "id" | "authorId" | "createdAt" | "updatedAt">;
    userId: string;
    path: string;
};

type UpdateImageParams = {
    image: Partial<NewImage> & { id: string };
    userId: string;
    path: string;
};

type GetAllImagesParams = {
    limit?: number;
    page: number;
    searchQuery?: string;
};

type GetUserImagesParams = {
    limit?: number;
    page: number;
    userId: string;
};

function configureCloudinary() {
    cloudinary.config({
        cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
        api_key: process.env.CLOUDINARY_API_KEY,
        api_secret: process.env.CLOUDINARY_API_SECRET,
        secure: true,
    });
}

async function getAuthenticatedUser() {
    const { userId: clerkUserId } = await auth();

    if (!clerkUserId) {
        throw new Error("Unauthorized: Please Sign In");
    }

    const [user] = await db
        .select()
        .from(users)
        .where(eq(users.clerkId, clerkUserId))
        .limit(1);

    if (!user) {
        throw new Error("User Not Found");
    }

    return user;
}

export async function addImage({ image, userId, path }: AddImageParams) {
    try {
        const author = await getAuthenticatedUser();

        if (author.id !== userId) {
            throw new Error("Unauthorized");
        }

        const [newImage] = await db
            .insert(images)
            .values({
                ...image,
                authorId: author.id,
            })
            .returning();

        revalidatePath(path);

        return newImage;
    } catch (error) {
        handleError(error);
    }
}

export async function updateImage({ image, userId, path }: UpdateImageParams) {
    try {
        const author = await getAuthenticatedUser();

        if (author.id !== userId) {
            throw new Error("Unauthorized");
        }

        const { id, authorId, createdAt, updatedAt, ...values } = image;

        const [updatedImage] = await db
            .update(images)
            .set(values)
            .where(and(eq(images.id, id), eq(images.authorId, author.id)))
            .returning();

        if (!updatedImage) {
            throw new Error("Image Not Found Or Unauthorized");
        }

        revalidatePath(path);

        return updatedImage;
    } catch (error) {
        handleError(error);
    }
}

export async function deleteImage(imageId: string) {
    try {
        const author = await getAuthenticatedUser();

        const [deletedImage] = await db
            .delete(images)
            .where(and(eq(images.id, imageId), eq(images.authorId, author.id)))
            .returning();

        if (!deletedImage) {
            throw new Error("Image Not Found Or Unauthorized");
        }

        revalidatePath("/");
    } catch (error) {
        handleError(error);
        return;
    }

    redirect("/");
}

export async function getImageById(imageId: string) {
    try {
        const [result] = await db
            .select({
                image: images,
                author: authorColumns,
            })
            .from(images)
            .leftJoin(users, eq(images.authorId, users.id))
            .where(eq(images.id, imageId))
            .limit(1);

        if (!result) {
            throw new Error("Image Not Found");
        }

        return {
            ...result.image,
            author: result.author?.id ? result.author : null,
        };
    } catch (error) {
        handleError(error);
    }
}

export async function getAllImages({
    limit = 9,
    page = 1,
    searchQuery = "",
}: GetAllImagesParams) {
    configureCloudinary();

    try {
        const safeLimit = Math.max(1, Math.min(100, Math.floor(limit)));

        const safePage = Math.max(1, Math.floor(page));
        const skipAmount = (safePage - 1) * safeLimit;

        let resourceIds: string[] = [];

        if (searchQuery.trim()) {
            const { resources } = await cloudinary.search
                .expression(`folder=imaginify AND (${searchQuery})`)
                .max_results(500)
                .execute();

            resourceIds = resources.map(
                (resource: { public_id: string }) => resource.public_id,
            );

            if (resourceIds.length === 0) {
                const [savedCount] = await db
                    .select({ total: count() })
                    .from(images);

                return {
                    data: [],
                    totalPage: 0,
                    totalPages: 0,
                    savedImages: Number(savedCount.total),
                };
            }
        }

        const whereCondition = searchQuery.trim()
            ? inArray(images.publicId, resourceIds)
            : undefined;

        const rows = await db
            .select({
                image: images,
                author: authorColumns,
            })
            .from(images)
            .leftJoin(users, eq(images.authorId, users.id))
            .where(whereCondition)
            .orderBy(desc(images.updatedAt))
            .limit(safeLimit)
            .offset(skipAmount);

        const data = rows.map((row) => ({
            ...row.image,
            author: row.author?.id ? row.author : null,
        }));

        const [totalResult] = await db
            .select({ total: count() })
            .from(images)
            .where(whereCondition);

        const [savedResult] = await db.select({ total: count() }).from(images);

        const totalImages = Number(totalResult.total);
        const savedImages = Number(savedResult.total);

        const totalPages = Math.ceil(totalImages / safeLimit);

        return {
            data,
            totalPage: totalPages,
            totalPages,
            savedImages,
        };
    } catch (error) {
        handleError(error);
        throw error;
    }
}

export async function getUserImages({
    limit = 9,
    page = 1,
    userId,
}: GetUserImagesParams) {
    try {
        const author = await getAuthenticatedUser();

        if (author.id !== userId) {
            throw new Error("Unauthorized");
        }

        const safeLimit = Math.max(1, Math.min(100, Math.floor(limit)));

        const safePage = Math.max(1, Math.floor(page));
        const skipAmount = (safePage - 1) * safeLimit;

        const rows = await db
            .select({
                image: images,
                author: authorColumns,
            })
            .from(images)
            .leftJoin(users, eq(images.authorId, users.id))
            .where(eq(images.authorId, author.id))
            .orderBy(desc(images.updatedAt))
            .limit(safeLimit)
            .offset(skipAmount);

        const data = rows.map((row) => ({
            ...row.image,
            author: row.author?.id ? row.author : null,
        }));

        const [totalResult] = await db
            .select({ total: count() })
            .from(images)
            .where(eq(images.authorId, author.id));

        const totalImages = Number(totalResult.total);

        return {
            data,
            totalPages: Math.ceil(totalImages / safeLimit),
        };
    } catch (error) {
        handleError(error);
    }
}
