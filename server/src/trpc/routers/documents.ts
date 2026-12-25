import { z } from 'zod';
import { protectedProcedure, publicProcedure, router } from '@/trpc/trpc.js';
import {
   categories,
   documents,
   notes,
   pages,
   transcriptions,
} from '@/db/schema/index.js';
import { user } from '@/db/schema/index.js';
import { and, asc, count, desc, eq, ilike, or, sql } from 'drizzle-orm';
import cloudinary from '@/lib/cloudinary.js';
import { TRPCError } from '@trpc/server';
import {
   isEditor,
   listActivitySchema,
   listDocumentsSchema,
   updateDocumentSchema,
   uploadDocumentSchema,
} from '@folio/shared';
import { isContributor } from '@folio/shared';
import { db } from '@/db/index.js';
import { pdfQueue } from '@/lib/queue.js';
import { escapeLike } from '@/lib/search.js';
import { documentVisibility } from '@/lib/document-visibility.js';
import { getDocumentProgress } from '@/lib/transcription-progress.js';
import { getActivity } from '@/lib/activity.js';

export async function assertCategoryExists(categoryId?: string | null) {
   if (!categoryId) return;
   const [row] = await db
      .select({ id: categories.id })
      .from(categories)
      .where(eq(categories.id, categoryId))
      .limit(1);
   if (!row)
      throw new TRPCError({ code: 'BAD_REQUEST', message: 'Unknown category' });
}

export const documentsRouter = router({
   upload: protectedProcedure
      .input(uploadDocumentSchema)
      .mutation(async ({ ctx, input }) => {
         if (!isContributor(ctx.user.globalRole)) {
            throw new TRPCError({
               code: 'FORBIDDEN',
               message: 'Only contributors and above can upload documents',
            });
         }

         assertCategoryExists(input.categoryId);

         if (input.fileType === 'pdf') {
            if (!input.fileBase64) {
               throw new TRPCError({
                  code: 'BAD_REQUEST',
                  message: 'A PDF file is required',
               });
            }

            const [document] = await db
               .insert(documents)
               .values({
                  title: input.title,
                  description: input.description ?? null,
                  uploadedBy: ctx.user.id,
                  status: 'processing',
                  categoryId: input.categoryId ?? null,
               })
               .returning();

            await pdfQueue.add('process-pdf', {
               documentId: document.id,
               fileBase64: input.fileBase64,
            });

            return document;
         }

         if (input.fileType === 'image' && input.files?.length) {
            const [document] = await db
               .insert(documents)
               .values({
                  title: input.title,
                  description: input.description ?? null,
                  uploadedBy: ctx.user.id,
                  status: 'ready',
                  categoryId: input.categoryId ?? null,
               })
               .returning();

            const uploadedIds: string[] = [];

            try {
               for (let i = 0; i < input.files.length; i++) {
                  const uploaded = await cloudinary.uploader.upload(
                     input.files[i],
                     {
                        folder: 'folio/documents',
                        resource_type: 'image',
                     },
                  );

                  // Track before the DB insert, so an insert failure still cleans up
                  uploadedIds.push(uploaded.public_id);

                  await db.insert(pages).values({
                     documentId: document.id,
                     pageNumber: i + 1,
                     title: `Page ${i + 1}`,
                     imageUrl: uploaded.secure_url,
                     cloudinaryPublicId: uploaded.public_id,
                  });
               }
            } catch (err) {
               console.error(
                  'Image upload failed, rolling back document:',
                  err,
               );

               try {
                  // cascade removes any pages already inserted
                  await db
                     .delete(documents)
                     .where(eq(documents.id, document.id));
               } catch (cleanupErr) {
                  console.error(
                     'Failed to delete partial document:',
                     cleanupErr,
                  );
               }

               if (uploadedIds.length) {
                  try {
                     await cloudinary.api.delete_resources(uploadedIds);
                  } catch (cleanupErr) {
                     console.error(
                        'Failed to delete orphaned images:',
                        cleanupErr,
                     );
                  }
               }

               throw new TRPCError({
                  code: 'INTERNAL_SERVER_ERROR',
                  message: 'Failed to upload images. Please try again.',
               });
            }

            return document;
         }

         const [document] = await db
            .insert(documents)
            .values({
               title: input.title,
               description: input.description ?? null,
               uploadedBy: ctx.user.id,
               status: 'ready',
               categoryId: input.categoryId ?? null,
            })
            .returning();

         return document;
      }),

   list: publicProcedure
      .input(listDocumentsSchema)
      .query(async ({ ctx, input }) => {
         const offset = (input.page - 1) * input.limit;

         const term = input.search?.trim();
         const pattern = term ? `%${escapeLike(term)}%` : undefined;

         const pageCountSql = sql<number>`(
          SELECT COUNT(*) FROM ${pages} WHERE ${pages.documentId} = ${documents.id}
         )`;

         const transcribedCountSql = sql<number>`(
          SELECT COUNT(*) FROM ${pages} p
          WHERE p.document_id = ${documents.id}
          AND EXISTS (
          SELECT 1 FROM ${transcriptions} t
          WHERE t.page_id = p.id AND t.status = 'approved'
            )
         )`;

         const needsReviewCountSql = sql<number>`(
          SELECT COUNT(*) FROM ${pages} p
          WHERE p.document_id = ${documents.id}
          AND EXISTS (
             SELECT 1 FROM ${transcriptions} t
             WHERE t.page_id = p.id AND t.status = 'submitted'
             )
          AND NOT EXISTS (
             SELECT 1 FROM ${transcriptions} t
             WHERE t.page_id = p.id AND t.status = 'approved'
             )
          )`;

         const completionSql = sql`(${transcribedCountSql})::numeric / NULLIF(${pageCountSql}, 0)`;

         const orderBy = {
            newest: [desc(documents.createdAt), desc(documents.id)],
            oldest: [asc(documents.createdAt), asc(documents.id)],
            'title-asc': [
               asc(sql`lower(${documents.title})`),
               asc(documents.id),
            ],
            'most-completed': [
               sql`${completionSql} DESC NULLS LAST`,
               desc(documents.createdAt),
               desc(documents.id),
            ],
            'least-completed': [
               sql`${completionSql} ASC NULLS LAST`,
               desc(documents.createdAt),
               desc(documents.id),
            ],
         }[input.sort];

         const contentMatch =
            term && term.length >= 3
               ? sql`EXISTS (
                SELECT 1 FROM ${pages}
                INNER JOIN ${transcriptions}
                ON ${transcriptions.pageId} = ${pages.id}
                WHERE ${pages.documentId} = ${documents.id}
                AND ${transcriptions.status} = 'approved'
                AND ${transcriptions.content} ILIKE ${pattern}
                )`
               : undefined;

         const searchFilter = pattern
            ? or(
                 ilike(documents.title, pattern),
                 ilike(documents.description, pattern),
                 ilike(user.username, pattern),
                 ilike(user.name, pattern),
                 contentMatch, // or() ignores undefined
              )
            : undefined;

         const ready = eq(documents.status, 'ready');

         const inProgressFilter =
            input.status === 'all-documents' &&
            (input.sort === 'most-completed' ||
               input.sort === 'least-completed')
               ? and(
                    ready,
                    sql`${transcribedCountSql} > 0`,
                    sql`${transcribedCountSql} < ${pageCountSql}`,
                 )
               : undefined;

         const transcribedFilter =
            input.status === 'completed'
               ? and(
                    ready,
                    sql`(${pageCountSql} > 0 AND ${pageCountSql} = ${transcribedCountSql})`,
                 )
               : input.status === 'in-progress'
                 ? and(
                      ready,
                      sql`${transcribedCountSql} > 0`,
                      sql`${transcribedCountSql} < ${pageCountSql}`,
                   )
                 : input.status === 'not-started'
                   ? and(ready, sql`${transcribedCountSql} = 0`)
                   : undefined;

         const where = and(
            documentVisibility(ctx.user),
            searchFilter,
            inProgressFilter,
            transcribedFilter,
            input.categoryId
               ? eq(documents.categoryId, input.categoryId)
               : undefined,
            input.categorySlug
               ? eq(categories.slug, input.categorySlug)
               : undefined,
            input.collectionId
               ? eq(documents.collectionId, input.collectionId)
               : undefined,
            input.userId ? eq(documents.uploadedBy, input.userId) : undefined,
         );

         const [results, [{ total }]] = await Promise.all([
            db
               .select({
                  id: documents.id,
                  title: documents.title,
                  description: documents.description,
                  uploadedBy: documents.uploadedBy,
                  collectionId: documents.collectionId,
                  status: documents.status,
                  createdAt: documents.createdAt,
                  updatedAt: documents.updatedAt,
                  categoryId: documents.categoryId,
                  categoryName: categories.name,
                  categorySlug: categories.slug,
                  uploaderName: user.name,
                  uploaderUsername: user.username,
                  coverImageUrl: sql<string | null>`(
                   SELECT image_url FROM document_pages
                   WHERE document_id = ${documents.id}
                   AND page_number = 1
                   LIMIT 1
                  )`,
                  pageCount: pageCountSql.mapWith(Number),
                  approvedCount: transcribedCountSql.mapWith(Number),
                  needsReviewCount: needsReviewCountSql.mapWith(Number),
               })
               .from(documents)
               .leftJoin(user, eq(user.id, documents.uploadedBy))
               .leftJoin(categories, eq(categories.id, documents.categoryId))
               .where(where)
               .limit(input.limit)
               .offset(offset)
               .orderBy(...orderBy),

            db
               .select({ total: count() })
               .from(documents)
               .leftJoin(user, eq(user.id, documents.uploadedBy))
               .leftJoin(categories, eq(categories.id, documents.categoryId))
               .where(where),
         ]);

         return {
            documents: results,
            totalCount: Number(total),
            totalPages: Math.ceil(Number(total) / input.limit),
         };
      }),

   listActivity: publicProcedure
      .input(listActivitySchema)
      .query(({ ctx, input }) =>
         getActivity(
            and(eq(documents.id, input.id), documentVisibility(ctx.user)),
            input.page,
         ),
      ),

   getById: publicProcedure
      .input(z.object({ id: z.string() }))
      .query(async ({ ctx, input }) => {
         const [document] = await db
            .select({
               id: documents.id,
               title: documents.title,
               description: documents.description,
               uploadedBy: documents.uploadedBy,
               collectionId: documents.collectionId,
               status: documents.status,
               createdAt: documents.createdAt,
               updatedAt: documents.updatedAt,
               categoryId: documents.categoryId,
               uploaderName: user.name,
               uploaderUsername: user.username,
               categoryName: categories.name,
               categorySlug: categories.slug,
               coverImageUrl: sql<string | null>`(
                 SELECT image_url FROM document_pages
                 WHERE document_id = ${documents.id}
                 AND page_number = 1
                 LIMIT 1
               )`,
               pageCount: sql<number>`(
                 SELECT COUNT(*) FROM document_pages
                 WHERE document_id = ${documents.id}
               )`,
            })
            .from(documents)
            .leftJoin(user, eq(user.id, documents.uploadedBy))
            .leftJoin(categories, eq(categories.id, documents.categoryId))
            .where(eq(documents.id, input.id));

         if (!document) throw new TRPCError({ code: 'NOT_FOUND' });

         return document;
      }),

   getStats: publicProcedure
      .input(z.object({ id: z.string() }))
      .query(async ({ ctx, input }) => {
         // Reuse the same visibility rule as getById
         const [document] = await db
            .select({ id: documents.id })
            .from(documents)
            .where(
               and(eq(documents.id, input.id), documentVisibility(ctx.user)),
            );

         if (!document) throw new TRPCError({ code: 'NOT_FOUND' });

         return getDocumentProgress(input.id);
      }),

   update: protectedProcedure
      .input(updateDocumentSchema)
      .mutation(async ({ ctx, input }) => {
         if (!isContributor(ctx.user.globalRole)) {
            throw new TRPCError({
               code: 'FORBIDDEN',
               message: 'Only contributors and above can edit documents',
            });
         }

         await assertCategoryExists(input.categoryId);

         // A user cannot edit another user's document
         const [existing] = await db
            .select()
            .from(documents)
            .where(eq(documents.id, input.id))
            .limit(1);

         if (!existing) throw new TRPCError({ code: 'NOT_FOUND' });
         if (
            existing.uploadedBy !== ctx.user.id &&
            !isEditor(ctx.user.globalRole)
         )
            throw new TRPCError({ code: 'FORBIDDEN' });

         // Update the document
         const { id, ...fields } = input;

         const [updated] = await db
            .update(documents)
            .set(fields)
            .where(eq(documents.id, id))
            .returning();

         if (!updated) throw new TRPCError({ code: 'NOT_FOUND' });

         return updated;
      }),

   delete: protectedProcedure
      .input(z.object({ id: z.string() }))
      .mutation(async ({ ctx, input }) => {
         if (!isContributor(ctx.user.globalRole)) {
            throw new TRPCError({
               code: 'FORBIDDEN',
               message: 'Only contributors and above can delete documents',
            });
         }

         const [existing] = await db
            .select({ id: documents.id, uploadedBy: documents.uploadedBy })
            .from(documents)
            .where(eq(documents.id, input.id))
            .limit(1);

         if (!existing) throw new TRPCError({ code: 'NOT_FOUND' });

         if (
            existing.uploadedBy !== ctx.user.id &&
            !isEditor(ctx.user.globalRole)
         ) {
            throw new TRPCError({
               code: 'FORBIDDEN',
               message: 'You can only delete your own documents',
            });
         }

         const pageRows = await db
            .select({ publicId: pages.cloudinaryPublicId })
            .from(pages)
            .where(eq(pages.documentId, input.id));

         const [deleted] = await db
            .delete(documents)
            .where(eq(documents.id, input.id))
            .returning();

         if (!deleted) throw new TRPCError({ code: 'NOT_FOUND' });

         // Best-effort: a Cloudinary failure must not undo or fail the delete
         const ids = pageRows.map((p) => p.publicId);
         for (let i = 0; i < ids.length; i += 100) {
            try {
               await cloudinary.api.delete_resources(ids.slice(i, i + 100));
            } catch (err) {
               console.error('Cloudinary cleanup failed:', err);
            }
         }

         return deleted;
      }),

   getCurrentUserDocuments: protectedProcedure
      .input(listDocumentsSchema)
      .query(async ({ ctx, input }) => {
         const offset = (input.page - 1) * input.limit;

         const term = input.search?.trim();
         const pattern = term ? `%${escapeLike(term)}%` : undefined;

         const searchFilter = pattern
            ? or(
                 ilike(documents.title, pattern),
                 ilike(documents.description, pattern),
              )
            : undefined;

         const where = and(eq(documents.uploadedBy, ctx.user.id), searchFilter);

         const [results, [{ total }]] = await Promise.all([
            db
               .select({
                  id: documents.id,
                  title: documents.title,
                  description: documents.description,
                  uploadedBy: documents.uploadedBy,
                  createdBy: documents.uploadedBy,
                  createdAt: documents.createdAt,
                  collectionId: documents.collectionId,
                  updatedAt: documents.updatedAt,
                  status: documents.status,
                  coverImageUrl: sql<string | null>`(
                     SELECT p.image_url FROM document_pages p
                     WHERE p.document_id = "documents"."id"
                     ORDER BY p.page_number ASC
                     LIMIT 1
                  )`,
                  pageCount: sql<number>`(
                     SELECT COUNT(*) FROM document_pages p
                     WHERE p.document_id = "documents"."id"
                  )`.mapWith(Number),
               })
               .from(documents)
               .where(where)
               .limit(input.limit)
               .offset(offset)
               .orderBy(desc(documents.createdAt)),

            db.select({ total: count() }).from(documents).where(where),
         ]);

         return {
            documents: results,
            totalCount: Number(total),
            totalPages: Math.ceil(Number(total) / input.limit),
         };
      }),
});
