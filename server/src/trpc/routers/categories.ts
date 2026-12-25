import { db } from '@/db/index.js';
import { categories } from '@/db/schema/categories.js';
import { editorProcedure, publicProcedure, router } from '@/trpc/trpc.js';
import {
   approveSuggestionSchema,
   createCategorySchema,
   deleteCategorySchema,
   dismissSuggestionSchema,
   rejectSuggestionSchema,
   updateCategorySchema,
} from '@folio/shared';
import { TRPCError } from '@trpc/server';
import { and, asc, count, desc, eq, isNull, ne, sql } from 'drizzle-orm';
import { protectedProcedure } from '@/trpc/trpc.js';
import {
   isContributor,
   MAX_PENDING_SUGGESTIONS,
   suggestCategorySchema,
} from '@folio/shared';
import { categorySuggestions } from '@/db/schema/categorySuggestions.js';
import { user } from '@/db/schema/auth.js';
import { sendCategorySuggestionEmail } from '@/lib/email.js';

const slugify = (s: string) =>
   s
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');

function notifySuggester(
   userId: string,
   data: { approved: boolean; categoryName: string; reason?: string | null },
) {
   void (async () => {
      const [u] = await db
         .select({ email: user.email })
         .from(user)
         .where(eq(user.id, userId))
         .limit(1);
      if (u) await sendCategorySuggestionEmail({ to: u.email, ...data });
   })().catch((e) => console.error('Suggestion notification failed:', e));
}

function isUniqueViolation(e: unknown) {
   const err = e as { code?: string; cause?: { code?: string } };
   return err.code === '23505' || err.cause?.code === '23505';
}

export const categoriesRouter = router({
   list: publicProcedure.query(() =>
      db
         .select({
            id: categories.id,
            name: categories.name,
            slug: categories.slug,
            documentCount: sql<number>`(
               SELECT COUNT(*) FROM documents d WHERE d.category_id = categories.id
               )`.mapWith(Number),
            collectionCount: sql<number>`(
                SELECT COUNT(*) FROM collections c WHERE c.category_id = categories.id
               )`.mapWith(Number),
         })
         .from(categories)
         .orderBy(asc(sql`lower(${categories.name})`), asc(categories.id)),
   ),

   create: editorProcedure
      .input(createCategorySchema)
      .mutation(async ({ input }) => {
         const slug = slugify(input.name);
         if (!slug)
            throw new TRPCError({
               code: 'BAD_REQUEST',
               message: 'Invalid name',
            });
         try {
            const [row] = await db
               .insert(categories)
               .values({ name: input.name, slug })
               .returning();
            return row;
         } catch (e) {
            if (isUniqueViolation(e))
               throw new TRPCError({
                  code: 'CONFLICT',
                  message: 'Category already exists',
               });

            console.error(e);
            throw new TRPCError({
               code: 'INTERNAL_SERVER_ERROR',
               message: 'Something went wrong. Try again.',
            });
         }
      }),

   update: editorProcedure
      .input(updateCategorySchema)
      .mutation(async ({ input }) => {
         const slug = slugify(input.name);
         if (!slug)
            throw new TRPCError({
               code: 'BAD_REQUEST',
               message: 'Invalid name',
            });

         try {
            const [row] = await db
               .update(categories)
               .set({ name: input.name, slug })
               .where(eq(categories.id, input.id))
               .returning();

            if (!row)
               throw new TRPCError({
                  code: 'NOT_FOUND',
                  message: 'Category not found',
               });
            return row;
         } catch (e) {
            if (isUniqueViolation(e))
               throw new TRPCError({
                  code: 'CONFLICT',
                  message: 'Category already exists',
               });
            console.error(e);
            throw new TRPCError({
               code: 'INTERNAL_SERVER_ERROR',
               message: 'Something went wrong. Try again.',
            });
         }
      }),

   delete: editorProcedure
      .input(deleteCategorySchema)
      .mutation(async ({ input }) => {
         const [row] = await db
            .delete(categories)
            .where(eq(categories.id, input.id))
            .returning({ id: categories.id });

         if (!row)
            throw new TRPCError({
               code: 'NOT_FOUND',
               message: 'Category not found',
            });
         return { id: row.id };
      }),

   suggest: protectedProcedure
      .input(suggestCategorySchema)
      .mutation(async ({ ctx, input }) => {
         if (!isContributor(ctx.user.globalRole))
            throw new TRPCError({ code: 'FORBIDDEN' });

         const slug = slugify(input.name);
         if (!slug)
            throw new TRPCError({
               code: 'BAD_REQUEST',
               message: 'Invalid name',
            });

         const [existing] = await db
            .select({ id: categories.id })
            .from(categories)
            .where(eq(categories.slug, slug))
            .limit(1);
         if (existing)
            throw new TRPCError({
               code: 'CONFLICT',
               message: 'A category with this name already exists',
            });

         const [{ n }] = await db
            .select({ n: count() })
            .from(categorySuggestions)
            .where(
               and(
                  eq(categorySuggestions.userId, ctx.user.id),
                  eq(categorySuggestions.status, 'pending'),
               ),
            );

         if (n >= MAX_PENDING_SUGGESTIONS)
            throw new TRPCError({
               code: 'TOO_MANY_REQUESTS',
               message: `You can have up to ${MAX_PENDING_SUGGESTIONS} pending suggestions. Wait for an editor to review them.`,
            });

         try {
            const [row] = await db
               .insert(categorySuggestions)
               .values({
                  name: input.name,
                  reason: input.reason || null,
                  userId: ctx.user.id,
               })
               .returning();

            console.log(row);
            return row;
         } catch (e) {
            if (isUniqueViolation(e))
               throw new TRPCError({
                  code: 'CONFLICT',
                  message: 'Category already exists',
               });
            console.error(e);
            throw new TRPCError({
               code: 'INTERNAL_SERVER_ERROR',
               message: 'Something went wrong. Try again.',
            });
         }
      }),

   listSuggestions: editorProcedure.query(() =>
      db
         .select({
            id: categorySuggestions.id,
            categoryName: categorySuggestions.name,
            reason: categorySuggestions.reason,
            createdAt: categorySuggestions.createdAt,
            username: user.username,
            name: user.name,
         })
         .from(categorySuggestions)
         .leftJoin(user, eq(categorySuggestions.userId, user.id))
         .where(eq(categorySuggestions.status, 'pending'))
         .orderBy(
            asc(categorySuggestions.createdAt),
            asc(categorySuggestions.id),
         ),
   ),

   approveSuggestion: editorProcedure
      .input(approveSuggestionSchema)
      .mutation(async ({ ctx, input }) => {
         const { category, suggestion } = await db.transaction(async (tx) => {
            // claim it: only a pending row can be approved, even with two editors at once
            const [claimed] = await tx
               .update(categorySuggestions)
               .set({
                  status: 'approved',
                  reviewedBy: ctx.user.id,
                  reviewedAt: new Date(),
               })
               .where(
                  and(
                     eq(categorySuggestions.id, input.id),
                     eq(categorySuggestions.status, 'pending'),
                  ),
               )
               .returning();
            if (!claimed)
               throw new TRPCError({
                  code: 'NOT_FOUND',
                  message: 'Suggestion not found or already reviewed',
               });

            const name = input.name ?? claimed.name;
            const slug = slugify(name);
            if (!slug)
               throw new TRPCError({
                  code: 'BAD_REQUEST',
                  message: 'Invalid name',
               });

            try {
               const [created] = await tx
                  .insert(categories)
                  .values({ name, slug })
                  .returning();
               await tx
                  .update(categorySuggestions)
                  .set({ categoryId: created.id })
                  .where(eq(categorySuggestions.id, claimed.id));
               return { category: created, suggestion: claimed };
            } catch (e) {
               if (isUniqueViolation(e))
                  throw new TRPCError({
                     code: 'CONFLICT',
                     message: 'Category already exists',
                  });
               console.error(e);
               throw new TRPCError({
                  code: 'INTERNAL_SERVER_ERROR',
                  message: 'Something went wrong. Try again.',
               });
            }
         });

         notifySuggester(suggestion.userId, {
            approved: true,
            categoryName: category.name,
         });
         return category;
      }),

   rejectSuggestion: editorProcedure
      .input(rejectSuggestionSchema)
      .mutation(async ({ ctx, input }) => {
         const [row] = await db
            .update(categorySuggestions)
            .set({
               status: 'rejected',
               reviewedBy: ctx.user.id,
               reviewedAt: new Date(),
               rejectionReason: input.reason || null,
            })
            .where(
               and(
                  eq(categorySuggestions.id, input.id),
                  eq(categorySuggestions.status, 'pending'),
               ),
            )
            .returning();
         if (!row)
            throw new TRPCError({
               code: 'NOT_FOUND',
               message: 'Suggestion not found or already reviewed',
            });

         notifySuggester(row.userId, {
            approved: false,
            categoryName: row.name,
            reason: row.rejectionReason,
         });
         return { id: row.id };
      }),

   myNotifications: protectedProcedure.query(({ ctx }) =>
      db
         .select({
            id: categorySuggestions.id,
            name: categorySuggestions.name,
            status: categorySuggestions.status,
            rejectionReason: categorySuggestions.rejectionReason,
            reviewedAt: categorySuggestions.reviewedAt,
            categoryName: categories.name, // can differ from `name` after a rename
         })
         .from(categorySuggestions)
         .leftJoin(
            categories,
            eq(categorySuggestions.categoryId, categories.id),
         )
         .where(
            and(
               eq(categorySuggestions.userId, ctx.user.id),
               ne(categorySuggestions.status, 'pending'),
               isNull(categorySuggestions.seenAt),
            ),
         )
         .orderBy(desc(categorySuggestions.reviewedAt)),
   ),

   dismissNotification: protectedProcedure
      .input(dismissSuggestionSchema)
      .mutation(async ({ ctx, input }) => {
         await db
            .update(categorySuggestions)
            .set({ seenAt: new Date() })
            .where(
               and(
                  eq(categorySuggestions.id, input.id),
                  eq(categorySuggestions.userId, ctx.user.id),
               ),
            );
         return { id: input.id };
      }),
});
