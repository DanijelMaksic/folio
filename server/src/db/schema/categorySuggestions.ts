import {
   index,
   pgTable,
   text,
   timestamp,
   uniqueIndex,
   uuid,
} from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';
import { user } from '@/db/schema/auth.js';
import { categories } from '@/db/schema/categories.js';
import { categorySuggestionStatusEnum } from '@/db/schema/enums.js';

export const categorySuggestions = pgTable(
   'category_suggestions',
   {
      id: text()
         .primaryKey()
         .$defaultFn(() => crypto.randomUUID()),
      userId: text()
         .notNull()
         .references(() => user.id, { onDelete: 'cascade' }),
      name: text().notNull(),
      reason: text(),
      status: categorySuggestionStatusEnum().notNull().default('pending'),

      // review
      reviewedBy: text().references(() => user.id, { onDelete: 'set null' }),
      reviewedAt: timestamp(),
      rejectionReason: text(),
      categoryId: text().references(() => categories.id, {
         onDelete: 'set null',
      }), // category id is to be set on approval

      // in-app notification: null until the suggester dismisses it
      seenAt: timestamp(),

      createdAt: timestamp().notNull().defaultNow(),
   },
   (t) => [
      index('category_suggestions_status_idx').on(t.status),
      index('category_suggestions_user_idx').on(t.userId),
      // one pending suggestion per name, case in-sensitive
      uniqueIndex('category_suggestions_pending_name_idx')
         .on(sql`lower(${t.name})`)
         .where(sql`${t.status} = 'pending'`),
   ],
);
