import { z } from 'zod';
import { and, asc, count, desc, eq, inArray, not, or, sql } from 'drizzle-orm';
import { router, adminProcedure } from '@/trpc/trpc.js';
import { TRPCError } from '@trpc/server';
import {
   adminRoleRequestSchema,
   isEditor,
   listRoleChangesSchema,
   listRoleRequestsSchema,
   reviewRoleRequestSchema,
   userRoleSchema,
} from '@folio/shared';
import { db } from '@/db/index.js';
import {
   sendRoleRequestApprovedEmail,
   sendRoleRequestRejectedEmail,
} from '@/lib/email.js';
import { session as sessionTable, user } from '@/db/schema/auth.js';
import { roleRequests } from '@/db/schema/roleRequests.js';
import { syncTwoFactorRow } from '@/lib/two-factor.js';
import { roleChanges } from '@/db/schema/roleChanges.js';
import { alias } from 'drizzle-orm/pg-core';

export const adminRouter = router({
   setUserRole: adminProcedure
      .input(userRoleSchema)
      .mutation(async ({ ctx, input }) => {
         if (input.userId === ctx.user.id) {
            throw new TRPCError({
               code: 'BAD_REQUEST',
               message: 'You cannot change your own role',
            });
         }

         const twoFactorEnabled = isEditor(input.role);

         await db.transaction(async (tx) => {
            const [target] = await tx
               .select({
                  role: user.globalRole,
                  username: user.username,
               })
               .from(user)
               .where(eq(user.id, input.userId))
               .limit(1)
               .for('update');

            if (!target) throw new TRPCError({ code: 'NOT_FOUND' });

            if (target.role === input.role) {
               throw new TRPCError({
                  code: 'BAD_REQUEST',
                  message: 'User already has this role',
               });
            }

            if (input.role === 'admin' && target.role !== 'editor') {
               throw new TRPCError({
                  code: 'BAD_REQUEST',
                  message: 'Only editors can be promoted to admin',
               });
            }

            await tx
               .update(user)
               .set({ globalRole: input.role, twoFactorEnabled })
               .where(eq(user.id, input.userId));

            await syncTwoFactorRow(tx, input.userId, twoFactorEnabled);

            await tx
               .delete(sessionTable)
               .where(eq(sessionTable.userId, input.userId));

            await tx.insert(roleChanges).values({
               actorId: ctx.user.id,
               targetId: input.userId,
               actorUsername: ctx.user.username,
               targetUsername: target.username,
               oldRole: target.role,
               newRole: input.role,
               source: 'direct',
            });
         });

         return { success: true };
      }),

   listEditors: adminProcedure.query(async () => {
      const editors = await db
         .select()
         .from(user)
         .where(eq(user.globalRole, 'editor'));

      return editors;
   }),

   listStaff: adminProcedure
      .input(z.object({ role: z.enum(['all', 'editor', 'admin']) }))
      .query(async ({ ctx, input }) => {
         const where =
            input.role === 'all'
               ? inArray(user.globalRole, ['editor', 'admin'])
               : eq(user.globalRole, input.role);

         const staff = await db
            .select({
               id: user.id,
               username: user.username,
               name: user.name,
               image: user.image,
               globalRole: user.globalRole,
            })
            .from(user)
            .where(where);

         return staff;
      }),

   listRoleRequests: adminProcedure
      .input(listRoleRequestsSchema)
      .output(z.array(adminRoleRequestSchema))
      .query(async ({ ctx, input }) => {
         const order =
            input.sort === 'newest'
               ? desc(roleRequests.createdAt)
               : asc(roleRequests.createdAt);

         const query = db
            .select({
               id: roleRequests.id,
               userId: roleRequests.userId,
               requestedRole: roleRequests.requestedRole,
               message: roleRequests.message,
               status: roleRequests.status,
               rejectionReason: roleRequests.rejectionReason,
               createdAt: roleRequests.createdAt,
               reviewedAt: roleRequests.reviewedAt,
               username: user.username,
               name: user.name,
               userAvatar: user.image,
               currentRole: user.globalRole,
            })
            .from(roleRequests)
            .innerJoin(user, eq(roleRequests.userId, user.id))
            .where(eq(roleRequests.status, 'pending'))
            .orderBy(order, asc(roleRequests.id));

         const rows = await (input.limit ? query.limit(input.limit) : query);

         return rows.map((r) => ({
            ...r,
            createdAt: r.createdAt.toISOString(),
            reviewedAt: r.reviewedAt?.toISOString() ?? null,
         }));
      }),

   approveRoleRequest: adminProcedure
      .input(reviewRoleRequestSchema)
      .mutation(async ({ ctx, input }) => {
         const [request] = await db
            .select({
               id: roleRequests.id,
               userId: roleRequests.userId,
               requestedRole: roleRequests.requestedRole,
               status: roleRequests.status,
               email: user.email,
            })
            .from(roleRequests)
            .innerJoin(user, eq(roleRequests.userId, user.id))
            .where(eq(roleRequests.id, input.id))
            .limit(1);

         if (!request) {
            throw new TRPCError({
               code: 'NOT_FOUND',
               message: 'Request not found',
            });
         }

         if (request.status !== 'pending') {
            throw new TRPCError({
               code: 'CONFLICT',
               message: 'This request has already been reviewed',
            });
         }

         if (request.requestedRole === 'admin') {
            throw new TRPCError({
               code: 'BAD_REQUEST',
               message: 'Admin role cannot be granted through a request',
            });
         }

         await db.transaction(async (tx) => {
            const [target] = await tx
               .select({ role: user.globalRole, username: user.username })
               .from(user)
               .where(eq(user.id, request.userId))
               .limit(1)
               .for('update');

            if (!target) throw new TRPCError({ code: 'NOT_FOUND' });

            const twoFactorEnabled = isEditor(request.requestedRole);

            await tx
               .update(user)
               .set({
                  globalRole: request.requestedRole,
                  twoFactorEnabled,
               })
               .where(eq(user.id, request.userId));

            await syncTwoFactorRow(tx, request.userId, twoFactorEnabled);

            await tx
               .update(roleRequests)
               .set({
                  status: 'approved',
                  reviewedBy: ctx.user.id,
                  reviewedAt: new Date(),
               })
               .where(
                  and(
                     eq(roleRequests.id, request.id),
                     eq(roleRequests.status, 'pending'),
                  ),
               );

            await tx
               .delete(sessionTable)
               .where(eq(sessionTable.userId, request.userId));

            await tx.insert(roleChanges).values({
               actorId: ctx.user.id,
               targetId: request.userId,
               actorUsername: ctx.user.username,
               targetUsername: target.username,
               oldRole: target.role,
               newRole: request.requestedRole,
               source: 'request',
            });
         });

         // A failed email must not undo a completed approval
         try {
            await sendRoleRequestApprovedEmail(
               request.email,
               request.requestedRole,
            );
         } catch (err) {
            console.error('Role approval email failed:', err);
         }

         return { success: true };
      }),

   rejectRoleRequest: adminProcedure
      .input(reviewRoleRequestSchema)
      .mutation(async ({ ctx, input }) => {
         const [request] = await db
            .select({
               id: roleRequests.id,
               status: roleRequests.status,
               email: user.email,
            })
            .from(roleRequests)
            .innerJoin(user, eq(roleRequests.userId, user.id))
            .where(eq(roleRequests.id, input.id))
            .limit(1);

         if (!request) {
            throw new TRPCError({
               code: 'NOT_FOUND',
               message: 'Request not found',
            });
         }
         if (request.status !== 'pending') {
            throw new TRPCError({
               code: 'CONFLICT',
               message: 'This request has already been reviewed',
            });
         }

         await db
            .update(roleRequests)
            .set({
               status: 'rejected',
               rejectionReason: input.reason || null,
               reviewedBy: ctx.user.id,
               reviewedAt: new Date(),
            })
            .where(
               and(
                  eq(roleRequests.id, request.id),
                  eq(roleRequests.status, 'pending'),
               ),
            );

         try {
            await sendRoleRequestRejectedEmail(request.email, input.reason);
         } catch (err) {
            console.error('Role rejection email failed:', err);
         }

         return { success: true };
      }),

   listRoleChanges: adminProcedure
      .input(listRoleChangesSchema)
      .query(async ({ ctx, input }) => {
         const offset = (input.page - 1) * input.limit;

         const promotion = sql`(case ${roleChanges.newRole} when 'admin' then 3 when 'editor' then 2 else 1 end) > (case ${roleChanges.oldRole} when 'admin' then 3 when 'editor' then 2 else 1 end)`;

         const where =
            input.type === 'promotion'
               ? promotion
               : input.type === 'demotion'
                 ? not(promotion)
                 : undefined;

         const order =
            input.sort === 'newest'
               ? desc(roleChanges.createdAt)
               : asc(roleChanges.createdAt);

         const actor = alias(user, 'actor');
         const target = alias(user, 'target');

         const [results, [{ total }]] = await Promise.all([
            db
               .select({
                  id: roleChanges.id,
                  actorId: roleChanges.actorId,
                  targetId: roleChanges.targetId,
                  actorUsername: sql<
                     string | null
                  >`coalesce(${actor.username}, ${roleChanges.actorUsername})`,
                  targetUsername: sql<
                     string | null
                  >`coalesce(${target.username}, ${roleChanges.targetUsername})`,
                  oldRole: roleChanges.oldRole,
                  newRole: roleChanges.newRole,
                  source: roleChanges.source,
                  createdAt: roleChanges.createdAt,
               })
               .from(roleChanges)
               .leftJoin(actor, eq(actor.id, roleChanges.actorId))
               .leftJoin(target, eq(target.id, roleChanges.targetId))
               .where(where)
               .limit(input.limit)
               .offset(offset)
               .orderBy(order, desc(roleChanges.id)),
            db.select({ total: count() }).from(roleChanges).where(where),
            ,
         ]);

         return {
            roleChanges: results,
            totalPages: Math.ceil(Number(total) / input.limit),
         };
      }),
});
