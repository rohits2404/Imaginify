import { defineRelations } from "drizzle-orm";
import * as schema from "./schema";

export const relations = defineRelations(schema, (r) => ({
    users: {
        images: r.many.images(),
        transactions: r.many.transactions(),
    },
    images: {
        author: r.one.users({
            from: r.images.authorId,
            to: r.users.id,
        }),
    },
    transactions: {
        buyer: r.one.users({
            from: r.transactions.buyerId,
            to: r.users.id,
        }),
    },
}));
