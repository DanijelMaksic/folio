import { db } from '@/db/index.js';
import * as schema from '@/db/schema/index.js';
import { betterAuth } from 'better-auth/minimal';
import {
   sendVerificationEmail,
   sendOtpEmail,
   sendPasswordResetEmail,
} from './email.js';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { twoFactor } from 'better-auth/plugins';
import { APIError, createAuthMiddleware } from 'better-auth/api';
import { count, eq } from 'drizzle-orm';
import { user as userTable } from '@/db/schema/index.js';
import { deleteUserContent } from '@/lib/delete-user-content.js';
import { passwordSchema } from '@folio/shared';

async function generateUsername(name: string) {
   const base =
      name
         .toLowerCase()
         .replace(/[^a-z0-9_]/g, '')
         .slice(0, 20) || 'user';

   for (let i = 0; i < 5; i++) {
      const candidate =
         i === 0 ? base : `${base}${Math.floor(1000 + Math.random() * 9000)}`;
      const [taken] = await db
         .select({ id: userTable.id })
         .from(userTable)
         .where(eq(userTable.username, candidate))
         .limit(1);
      if (!taken) return candidate;
   }
   return `${base}${crypto.randomUUID().slice(0, 8)}`;
}

export const auth = betterAuth({
   appName: 'Folio',
   baseURL: process.env.BETTER_AUTH_URL,
   secret: process.env.BETTER_AUTH_SECRET,
   database: drizzleAdapter(db, {
      provider: 'pg',
      schema: {
         ...schema,
         user: schema.user,
      },
   }),
   emailAndPassword: {
      enabled: true,
      requireEmailVerification: true,
      revokeSessionsOnPasswordReset: true,
      sendResetPassword: async ({ user, url, token }, request) => {
         void sendPasswordResetEmail({
            to: user.email,
            subject: 'Reset your password',
            url,
         });
      },
      onPasswordReset: async ({ user }, request) => {
         // your logic here
         console.log(`Password for user ${user.email} has been reset.`);
      },
   },
   emailVerification: {
      sendVerificationEmail: async ({ user, url }) => {
         await sendVerificationEmail(user.email, url);
      },
      autoSignInAfterVerification: true,
   },
   socialProviders: {
      google: {
         clientId: process.env.GOOGLE_CLIENT_ID!,
         clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
         mapProfileToUser: async (profile) => ({
            username: await generateUsername(
               profile.name || profile.email.split('@')[0],
            ),
         }),
      },
   },
   account: {
      accountLinking: { enabled: true, trustedProviders: ['google'] },
   },
   user: {
      additionalFields: {
         username: {
            type: 'string',
            required: true,
            unique: true,
         },
         globalRole: {
            type: 'string',
            required: false,
            defaultValue: 'contributor',
            input: false,
         },
      },
      deleteUser: {
         enabled: true,
         beforeDelete: async (u) => {
            // Don't let the last admin lock everyone out of role management
            const [self] = await db
               .select({ role: userTable.globalRole })
               .from(userTable)
               .where(eq(userTable.id, u.id));

            if (self?.role === 'admin') {
               const [{ n }] = await db
                  .select({ n: count() })
                  .from(userTable)
                  .where(eq(userTable.globalRole, 'admin'));
               if (n <= 1) {
                  throw new APIError('BAD_REQUEST', {
                     message:
                        'You are the only admin. Promote someone else first.',
                  });
               }
            }

            await deleteUserContent(u.id);
         },
      },
   },
   plugins: [
      twoFactor({
         skipVerificationOnEnable: true,
         otpOptions: {
            async sendOTP({ user, otp }) {
               await sendOtpEmail(user.email, otp);
            },
            period: 600, // 10 minutes in seconds
         },
      }),
   ],
   trustedOrigins: [process.env.CLIENT_URL!],
   hooks: {
      before: createAuthMiddleware(async (ctx) => {
         let password: unknown;
         if (ctx.path === '/sign-up/email') password = ctx.body?.password;
         else if (
            ctx.path === '/change-password' ||
            ctx.path === '/reset-password'
         )
            password = ctx.body?.newPassword;
         else return;

         const result = passwordSchema.safeParse(password);
         if (!result.success) {
            throw new APIError('BAD_REQUEST', {
               message: result.error.issues[0].message,
               code: 'PASSWORD_TOO_WEAK',
            });
         }
      }),
   },
   databaseHooks: {
      account: {
         create: {
            before: async (account) => {
               if (account.providerId === 'credential') return;
               const [u] = await db
                  .select({ role: userTable.globalRole })
                  .from(userTable)
                  .where(eq(userTable.id, account.userId))
                  .limit(1);
               if (u?.role === 'admin') return false; // aborts the link
            },
         },
      },
   },
   rateLimit: {
      ...(process.env.E2E_TESTING === 'true' && { enabled: false }),
      window: 60,
      max: 60,
      customRules: {
         '/sign-in/email': { window: 60, max: 5 },
         '/sign-up/email': { window: 60, max: 5 },
         '/sign-in/social': { window: 60, max: 10 },
         '/two-factor/send-otp': { window: 60, max: 3 },
         '/two-factor/verify-otp': { window: 60, max: 5 },
      },
   },
});

export type Auth = typeof auth;
