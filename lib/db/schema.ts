import {
    pgTable,
    uuid,
    integer,
    text,
    jsonb,
    timestamp,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
    id: uuid("id").defaultRandom().primaryKey(),
    clerkId: text("clerk_id").notNull().unique(),
    email: text("email").notNull().unique(),
    username: text("username").notNull().unique(),
    photo: text("photo").notNull(),
    firstName: text("first_name"),
    lastName: text("last_name"),
    planId: integer("plan_id").notNull().default(1),
    creditBalance: integer("credit_balance").notNull().default(10),
});

export const images = pgTable("images", {
    id: uuid("id").defaultRandom().primaryKey(),
    title: text("title").notNull(),
    transformationType: text("transformation_type").notNull(),
    publicId: text("public_id").notNull(),
    secureURL: text("secure_url").notNull(),
    width: integer("width"),
    height: integer("height"),

    config: jsonb("config").$type<Transformations | null>(),

    transformationUrl: text("transformation_url"),
    aspectRatio: text("aspect_ratio"),
    color: text("color"),
    prompt: text("prompt"),
    authorId: uuid("author_id").references(() => users.id, {
        onDelete: "cascade",
    }),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at")
        .notNull()
        .defaultNow()
        .$onUpdate(() => new Date()),
});

export const transactions = pgTable("transactions", {
    id: uuid("id").defaultRandom().primaryKey(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    stripeId: text("stripe_id").notNull().unique(),
    amount: integer("amount").notNull(),
    plan: text("plan"),
    credits: integer("credits"),
    buyerId: uuid("buyer_id").references(() => users.id, {
        onDelete: "set null",
    }),
});

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Image = typeof images.$inferSelect;
export type NewImage = typeof images.$inferInsert;
export type Transaction = typeof transactions.$inferSelect;
export type NewTransaction = typeof transactions.$inferInsert;
