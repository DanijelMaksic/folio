import { db } from '@/db/index.js';
import { user } from '@/db/schema/auth.js';
import { collections } from '@/db/schema/collections.js';
import { protectedProcedure, publicProcedure, router } from '@/trpc/trpc.js';
import {
   createCollectionSchema,
   isContributor,
   isEditor,
   listActivitySchema,
   listCollectionsSchema,
   updateCollectionSchema,
} from '@folio/shared';
import { TRPCError } from '@trpc/server';
import {
   and,
   asc,
   count,
   desc,
   eq,
   ilike,
   inArray,
   isNotNull,
   or,
   sql,
} from 'drizzle-orm';
import z from 'zod';
import { escapeLike } from '@/lib/search.js';
import { getCollectionProgress } from '@/lib/transcription-progress.js';
import { categories } from '@/db/schema/categories.js';
import { assertCategoryExists } from '@/trpc/routers/documents.js';
import { documents } from '@/db/schema/documents.js';
import { getActivity } from '@/lib/activity.js';
import { documentVisibility } from '@/lib/document-visibility.js';

export const collectionsRouter = router({
   create: protectedProcedure
      .input(createCollectionSchema)
      .mutation(async ({ ctx, input }) => {
         if (!isContributor(ctx.user.globalRole)) {
            throw new TRPCError({
               code: 'FORBIDDEN',
               message: 'Only contributors and above can create collections',
            });
         }

         await assertCategoryExists(input.categoryId);

         const [collection] = await db
            .insert(collections)
            .values({
               title: input.title,
               description: input.description ?? null,
               categoryId: input.categoryId ?? null,
               createdBy: ctx.user.id,
            })
            .returning();

         return collection;
      }),

   list: publicProcedure
      .input(listCollectionsSchema)
      .query(async ({ ctx, input }) => {
         const offset = (input.page - 1) * input.limit;

         const term = input.search?.trim();
         const pattern = term ? `%${escapeLike(term)}%` : undefined;

         const collectionPageCountSql = sql<number>`(
           SELECT COUNT(*) FROM document_pages p
           INNER JOIN documents d ON d.id = p.document_id
           WHERE d.collection_id = ${collections.id}
           AND d.status = 'ready'
         )`;

         const collectionApprovedPageCountSql = sql<number>`(
           SELECT COUNT(*) FROM document_pages p
           INNER JOIN documents d ON d.id = p.document_id
           WHERE d.collection_id = ${collections.id}
           AND d.status = 'ready'
           AND EXISTS (
              SELECT 1 FROM transcriptions t
              WHERE t.page_id = p.id AND t.status = 'approved'
           )
         )`;

         const collectionNeedsReviewPageCountSql = sql<number>`(
            SELECT COUNT(*) FROM document_pages p
            INNER JOIN documents d ON d.id = p.document_id
            WHERE d.collection_id = ${collections.id}
            AND d.status = 'ready'
            AND EXISTS (
               SELECT 1 FROM transcriptions t
               WHERE t.page_id = p.id AND t.status = 'submitted'
               )
            AND NOT EXISTS (
               SELECT 1 FROM transcriptions t
               WHERE t.page_id = p.id AND t.status = 'approved'
               )
            )`;

         const completionSql = sql`(${collectionApprovedPageCountSql})::numeric / NULLIF(${collectionPageCountSql}, 0)`;

         const orderBy = {
            newest: [desc(collections.createdAt), desc(collections.id)],
            oldest: [asc(collections.createdAt), asc(collections.id)],
            'title-asc': [
               asc(sql`lower(${collections.title})`),
               asc(collections.id),
            ],
            'most-completed': [
               desc(completionSql),
               desc(collections.createdAt),
               desc(collections.id),
            ],
            'least-completed': [
               asc(completionSql),
               desc(collections.createdAt),
               desc(collections.id),
            ],
         }[input.sort];

         const searchWhere = pattern
            ? or(
                 ilike(collections.title, pattern),
                 ilike(collections.description, pattern),
                 ilike(user.username, pattern),
                 ilike(user.name, pattern),
              )
            : undefined;

         const transcribedFilter =
            input.status === 'completed'
               ? sql`(${collectionPageCountSql} > 0 AND ${collectionPageCountSql} = ${collectionApprovedPageCountSql})`
               : input.status === 'in-progress'
                 ? and(
                      sql`${collectionApprovedPageCountSql} > 0`,
                      sql`${collectionApprovedPageCountSql} < ${collectionPageCountSql}`,
                   )
                 : input.status === 'not-started'
                   ? sql`${collectionApprovedPageCountSql} = 0`
                   : undefined;

         const inProgressFilter =
            input.sort === 'most-completed' || input.sort === 'least-completed'
               ? and(
                    sql`${collectionApprovedPageCountSql} > 0`,
                    sql`${collectionApprovedPageCountSql} < ${collectionPageCountSql}`,
                 )
               : undefined;

         const where = and(
            input.userId ? eq(collections.createdBy, input.userId) : undefined,
            searchWhere,
            inProgressFilter,
            input.categorySlug
               ? eq(categories.slug, input.categorySlug)
               : undefined,
            transcribedFilter,
            input.categoryId
               ? eq(collections.categoryId, input.categoryId)
               : undefined,
         );

         const [results, [{ total }]] = await Promise.all([
            db
               .select({
                  id: collections.id,
                  title: collections.title,
                  description: collections.description,
                  createdBy: collections.createdBy,
                  creatorName: user.name,
                  creatorUsername: user.username,
                  createdAt: collections.createdAt,
                  categoryName: categories.name,
                  categorySlug: categories.slug,
                  coverImageUrl: sql<string | null>`(
                     SELECT dp.image_url FROM document_pages dp
                     INNER JOIN documents d ON d.id = dp.document_id
                     WHERE d.collection_id = ${collections.id}
                     AND d.status = 'ready'
                     AND dp.page_number = 1
                     ORDER BY d.created_at DESC
                     LIMIT 1
                  )`,
                  pageCount: collectionPageCountSql.mapWith(Number),
                  approvedCount: collectionApprovedPageCountSql.mapWith(Number),
                  needsReviewCount:
                     collectionNeedsReviewPageCountSql.mapWith(Number),
               })
               .from(collections)
               .leftJoin(user, eq(user.id, collections.createdBy))
               .leftJoin(categories, eq(categories.id, collections.categoryId))
               .where(where)
               .limit(input.limit)
               .offset(offset)
               .orderBy(...orderBy),

            db
               .select({ total: count() })
               .from(collections)
               .leftJoin(user, eq(user.id, collections.createdBy))
               .leftJoin(categories, eq(categories.id, collections.categoryId))
               .where(where),
         ]);

         return {
            collections: results,
            totalCount: Number(total),
            totalPages: Math.ceil(Number(total) / input.limit),
         };
      }),

   listActivity: publicProcedure
      .input(listActivitySchema)
      .query(({ ctx, input }) =>
         getActivity(
            and(
               eq(documents.collectionId, input.id),
               eq(documents.status, 'ready'),
               documentVisibility(ctx.user),
            ),
            input.page,
         ),
      ),

   getById: publicProcedure
      .input(
         z.object({
            id: z.string(),
         }),
      )
      .query(async ({ ctx, input }) => {
         const [collection] = await db
            .select({
               id: collections.id,
               title: collections.title,
               description: collections.description,
               createdBy: collections.createdBy,
               featuredAt: collections.featuredAt,
               categoryId: collections.categoryId,
               creatorName: user.name,
               creatorUsername: user.username,
               createdAt: collections.createdAt,
               categoryName: categories.name,
               categorySlug: categories.slug,
            })
            .from(collections)
            .leftJoin(user, eq(user.id, collections.createdBy))
            .leftJoin(categories, eq(categories.id, collections.categoryId))
            .where(eq(collections.id, input.id));

         if (!collection) {
            throw new TRPCError({ code: 'NOT_FOUND' });
         }
         return collection;
      }),

   getStats: publicProcedure
      .input(z.object({ id: z.string() }))
      .query(async ({ input }) => {
         const [collection] = await db
            .select({ id: collections.id })
            .from(collections)
            .where(eq(collections.id, input.id));

         if (!collection) throw new TRPCError({ code: 'NOT_FOUND' });

         return getCollectionProgress(input.id);
      }),

   listFeatured: publicProcedure.query(async ({ ctx, input }) => {
      const result = db
         .select({
            id: collections.id,
            title: collections.title,
            description: collections.description,
            createdBy: collections.createdBy,
            creatorName: user.name,
            creatorUsername: user.username,
            createdAt: collections.createdAt,
            categoryName: categories.name,
            categorySlug: categories.slug,
            documentCount: sql<number>`(
                           SELECT COUNT(*) FROM documents d WHERE d.collection_id = collections.id
                           )`.mapWith(Number),
            coverImageUrl: sql<string | null>`(
               SELECT dp.image_url FROM document_pages dp
               INNER JOIN documents d ON d.id = dp.document_id
               WHERE d.collection_id = ${collections.id}
               AND d.status = 'ready'
               AND dp.page_number = 1
               ORDER BY d.created_at DESC
               LIMIT 1
            )`,
         })
         .from(collections)
         .leftJoin(user, eq(user.id, collections.createdBy))
         .leftJoin(categories, eq(categories.id, collections.categoryId))
         .where(isNotNull(collections.featuredAt))
         .orderBy(desc(collections.featuredAt));

      return result;
   }),

   getCurrentUserCollections: protectedProcedure
      .input(listCollectionsSchema)
      .query(async ({ ctx, input }) => {
         const offset = (input.page - 1) * input.limit;

         const where = eq(collections.createdBy, ctx.user.id);

         const [results, [{ total }]] = await Promise.all([
            db
               .select({
                  id: collections.id,
                  title: collections.title,
                  description: collections.description,
                  createdBy: collections.createdBy,
                  creatorName: user.name,
                  creatorUsername: user.username,
                  createdAt: collections.createdAt,
                  categoryName: categories.name,
                  categorySlug: categories.slug,
                  coverImageUrl: sql<string | null>`(
                     SELECT dp.image_url FROM document_pages dp
                     INNER JOIN documents d ON d.id = dp.document_id
                     WHERE d.collection_id = ${collections.id}
                     AND d.status = 'ready'
                     AND dp.page_number = 1
                     ORDER BY d.created_at DESC
                     LIMIT 1
                  )`,
               })
               .from(collections)
               .leftJoin(user, eq(user.id, collections.createdBy))
               .leftJoin(categories, eq(categories.id, collections.categoryId))
               .where(where)
               .limit(input.limit)
               .offset(offset)
               .orderBy(desc(collections.createdAt)),

            db.select({ total: count() }).from(collections).where(where),
         ]);

         return {
            collections: results,
            totalCount: Number(total),
            totalPages: Math.ceil(Number(total) / input.limit),
         };
      }),

   update: protectedProcedure
      .input(updateCollectionSchema)
      .mutation(async ({ ctx, input }) => {
         if (!isContributor(ctx.user.globalRole)) {
            throw new TRPCError({
               code: 'FORBIDDEN',
               message: 'Only contributors and above can edit collections',
            });
         }
         await assertCategoryExists(input.categoryId);

         const { id, isFeatured } = input;

         let featuredAt;

         if (isFeatured) {
            featuredAt = new Date();
         } else {
            featuredAt = null;
         }

         const [existing] = await db
            .select({ createdBy: collections.createdBy })
            .from(collections)
            .where(eq(collections.id, id))
            .limit(1);

         if (!existing) throw new TRPCError({ code: 'NOT_FOUND' });

         if (
            existing.createdBy !== ctx.user.id &&
            !isEditor(ctx.user.globalRole)
         ) {
            throw new TRPCError({ code: 'FORBIDDEN' });
         }

         const [updated] = await db
            .update(collections)
            .set({
               title: input.title,
               description: input.description,
               categoryId: input.categoryId,
               featuredAt: featuredAt,
            })
            .where(eq(collections.id, id))
            .returning();

         if (!updated) {
            throw new TRPCError({ code: 'NOT_FOUND' });
         }

         return updated;
      }),

   delete: protectedProcedure
      .input(z.object({ id: z.string() }))
      .mutation(async ({ ctx, input }) => {
         if (!isContributor(ctx.user.globalRole)) {
            throw new TRPCError({
               code: 'FORBIDDEN',
               message: 'Only contributors and above can delete collections',
            });
         }

         const { id } = input;

         const [existing] = await db
            .select({ createdBy: collections.createdBy })
            .from(collections)
            .where(eq(collections.id, id))
            .limit(1);

         if (!existing) throw new TRPCError({ code: 'NOT_FOUND' });

         if (
            existing.createdBy !== ctx.user.id &&
            !isEditor(ctx.user.globalRole)
         ) {
            throw new TRPCError({ code: 'FORBIDDEN' });
         }

         const [deleted] = await db
            .delete(collections)
            .where(eq(collections.id, input.id))
            .returning();

         if (!deleted) {
            throw new TRPCError({ code: 'NOT_FOUND' });
         }

         return deleted;
      }),

   updateDocuments: protectedProcedure
      .input(
         z
            .object({
               collectionId: z.string(),
               addIds: z.array(z.string()).max(50).default([]),
               removeIds: z.array(z.string()).max(50).default([]),
            })
            .refine((v) => v.addIds.length + v.removeIds.length > 0, {
               message: 'Nothing to update',
            })
            .refine((v) => !v.addIds.some((id) => v.removeIds.includes(id)), {
               message: 'A document cannot be added and removed at once',
            }),
      )
      .mutation(async ({ ctx, input }) => {
         const addIds = [...new Set(input.addIds)];
         const removeIds = [...new Set(input.removeIds)];
         const ids = [...addIds, ...removeIds];
         const staff = isEditor(ctx.user.globalRole);

         const [collection] = await db
            .select({ id: collections.id, createdBy: collections.createdBy })
            .from(collections)
            .where(eq(collections.id, input.collectionId))
            .limit(1);

         if (!collection) {
            throw new TRPCError({
               code: 'NOT_FOUND',
               message: 'Collection not found',
            });
         }
         if (!staff && collection.createdBy !== ctx.user.id) {
            throw new TRPCError({
               code: 'FORBIDDEN',
               message: 'You can only edit your own collections',
            });
         }

         const found = await db
            .select({
               id: documents.id,
               uploadedBy: documents.uploadedBy,
               status: documents.status,
            })
            .from(documents)
            .where(inArray(documents.id, ids));

         if (found.length !== ids.length) {
            throw new TRPCError({
               code: 'NOT_FOUND',
               message: 'Some documents were not found',
            });
         }
         if (!staff && found.some((d) => d.uploadedBy !== ctx.user.id)) {
            throw new TRPCError({
               code: 'FORBIDDEN',
               message: 'You can only cha your own documents',
            });
         }
         if (found.some((d) => addIds.includes(d.id) && d.status !== 'ready')) {
            throw new TRPCError({
               code: 'BAD_REQUEST',
               message: 'Only ready documents can be added',
            });
         }

         await db.transaction(async (tx) => {
            if (addIds.length)
               await tx
                  .update(documents)
                  .set({
                     collectionId: input.collectionId,
                     updatedAt: new Date(),
                  })
                  .where(inArray(documents.id, addIds));

            if (removeIds.length)
               await tx
                  .update(documents)
                  .set({ collectionId: null, updatedAt: new Date() })
                  .where(
                     and(
                        inArray(documents.id, removeIds),
                        eq(documents.collectionId, input.collectionId),
                     ),
                  );
         });

         return { added: addIds.length, removed: removeIds.length };
      }),
});
