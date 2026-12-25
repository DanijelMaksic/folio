import { z } from 'zod';

const RESERVED_USERNAMES = [
   'admin',
   'me',
   'settings',
   'profile',
   'edit',
   'explore',
   'feed',
   'login',
   'logout',
   'signup',
   'verify',
   'api',
   'static',
   'help',
   'about',
   'terms',
   'privacy',
   'support',
];

export const passwordSchema = z
   .string()
   .min(8, 'Password must be at least 8 characters')
   .max(128, 'Password must be 128 characters or less')
   .regex(/[a-zA-Z]/, 'Password must contain at least one letter')
   .regex(/[0-9]/, 'Password must contain at least one number');

// 'as const' is a const assertion that forces the compiler to infer the narrowest, most specific literal type possible for an expression rather than widening it to a general type like string or number
export const CONTRIBUTOR_ROLES = ['contributor', 'editor', 'admin'] as const;

export const EDITOR_ROLES = ['editor', 'admin'] as const;

export const GLOBAL_ROLES = ['contributor', 'editor', 'admin'] as const;
// Without 'as const', TypeScript infers ['editor', 'admin'] as string[], which would be unusable in .includes()

export function isContributor(role: string | null | undefined): boolean {
   return CONTRIBUTOR_ROLES.includes(
      role as (typeof CONTRIBUTOR_ROLES)[number],
   );
}

export function isEditor(role: string | null | undefined): boolean {
   if (!role) return false;
   return EDITOR_ROLES.includes(role as (typeof EDITOR_ROLES)[number]);
}

export type GlobalRole = (typeof GLOBAL_ROLES)[number];

export const usernameSchema = z
   .string()
   .min(1, { message: 'Username is required' })
   .max(30, { message: 'Username cannot be longer than 30 characters' })
   .regex(
      /^[a-z0-9_]+$/,
      'Username can only contain lowercase letters, numbers, and underscores',
   )
   .refine(
      (val) => !RESERVED_USERNAMES.includes(val),
      'This username is reserved',
   );

export const signUpSchema = z.object({
   username: usernameSchema,
   name: z
      .string()
      .trim()
      .min(1, 'Full name is required')
      .max(100, 'Full name must be 100 characters or less'),
   email: z
      .string()
      .min(1, 'Email is required')
      .pipe(z.email('Enter a valid email address')),
   password: z
      .string()
      .min(1, 'Password is required')
      .min(8, 'Password must be at least 8 characters')
      .max(128, 'Password must be 128 characters or less')
      .regex(/[a-zA-Z]/, 'Password must contain at least one letter')
      .regex(/[0-9]/, 'Password must contain at least one number'),
});

export const signInSchema = z.object({
   email: z
      .string('Email is required')
      .min(1)
      .pipe(z.email('Enter a valid email address')),
   password: z.string().min(1, 'Password is required'),
});

export const sendResetPasswordEmailSchema = z.object({
   email: z
      .string('Email is required')
      .min(1)
      .pipe(z.email('Enter a valid email address')),
});

export const resetPasswordSchema = z.object({
   newPassword: passwordSchema,
});

export const verifyOtpSchema = z.object({
   code: z.string().length(6, 'OTP must be 6 digits'),
});

export const userSchema = z.object({
   id: z.string(),
   name: z.string(),
   username: z.string(),
   email: z.email(),
   emailVerified: z.boolean(),
   image: z.string().nullable(),
   globalRole: z.enum(GLOBAL_ROLES),
   twoFactorEnabled: z.boolean().nullable(),
   createdAt: z.string(),
   updatedAt: z.string(),
});

export const updateProfileSchema = z.object({
   name: z
      .string()
      .trim()
      .min(1, 'Name is required')
      .max(40, 'Name must be 40 characters or less'),
   username: z
      .string()
      .trim()
      .min(3, 'Username must be at least 3 characters')
      .max(30, 'Username must be 30 characters or less')
      .regex(
         /^[a-zA-Z0-9_.]+$/,
         'Only letters, numbers, underscores and periods',
      ),
});

export const changePasswordSchema = z
   .object({
      currentPassword: z.string().min(1, 'Current password is required'),
      newPassword: passwordSchema,
      confirmPassword: z.string().min(1, 'Please confirm your new password'),
   })
   .refine((data) => data.newPassword === data.confirmPassword, {
      path: ['confirmPassword'],
      message: 'Passwords do not match',
   })
   .refine((data) => data.newPassword !== data.currentPassword, {
      path: ['newPassword'],
      message: 'New password must be different from the current one',
   });

export const AVATAR_MAX_BYTES = 5 * 1024 * 1024;

export const uploadAvatarSchema = z.object({
   fileBase64: z
      .string()
      .startsWith('data:image/', 'File must be an image')
      // base64 inflates size by ~4/3
      .max(Math.ceil(AVATAR_MAX_BYTES * 1.37), 'Image must be 5MB or less'),
});

export const contributionStatsSchema = z.object({
   documentsUploaded: z.number().int(),
   totalTranscriptions: z.number().int(),
   approved: z.number().int(),
   submitted: z.number().int(),
   rejected: z.number().int(),
   drafts: z.number().int(),
});

export const requestRoleSchema = z.object({
   message: z
      .string()
      .trim()
      .min(20, 'Please write at least 20 characters')
      .max(1000, 'Message must be 1000 characters or less'),
});

export const ROLE_REQUEST_STATUSES = [
   'pending',
   'approved',
   'rejected',
] as const;

export const roleRequestSchema = z.object({
   id: z.string(),
   requestedRole: z.enum(GLOBAL_ROLES),
   message: z.string(),
   status: z.enum(ROLE_REQUEST_STATUSES),
   rejectionReason: z.string().nullable(),
   createdAt: z.string(),
   reviewedAt: z.string().nullable(),
});

export const rejectRoleRequestFormSchema = z.object({
   reason: z.string().trim().max(500, 'Reason must be 500 characters or less'),
});

export const deleteProfileFormSchema = z.object({
   password: z.string().min(1, 'Password is required'),
});

export const adminRoleRequestSchema = roleRequestSchema.extend({
   userId: z.string(),
   username: z.string().nullable(),
   name: z.string().nullable(),
   userAvatar: z.string().nullable(),
   currentRole: z.enum(GLOBAL_ROLES),
});

export const listRoleRequestsSchema = z.object({
   sort: z.enum(['newest', 'oldest']).default('oldest'),
   limit: z.number().int().min(1).max(50).optional(),
});

export const listRoleChangesSchema = z.object({
   page: z.number().min(1).default(1),
   limit: z.number().min(1).max(100).default(20),
   type: z.enum(['all', 'promotion', 'demotion']).default('all'),
   sort: z.enum(['newest', 'oldest']).default('oldest'),
});

export const userRoleSchema = z.object({
   userId: z.string(),
   role: z.enum(GLOBAL_ROLES),
});

export const reviewRoleRequestSchema = z.object({
   id: z.string(),
   reason: z.string().trim().max(500).optional(),
});

export type SignUpInput = z.infer<typeof signUpSchema>;
export type SignInInput = z.infer<typeof signInSchema>;
export type SendResetPasswordInput = z.infer<
   typeof sendResetPasswordEmailSchema
>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type VerifyOtpInput = z.infer<typeof verifyOtpSchema>;
export type User = z.infer<typeof userSchema>;
export type UserRoleInput = z.infer<typeof userRoleSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type DeleteProfileFormInput = z.infer<typeof deleteProfileFormSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
export type ContributionStats = z.infer<typeof contributionStatsSchema>;
export type RoleRequest = z.infer<typeof roleRequestSchema>;
export type RejectRoleRequestInput = z.infer<
   typeof rejectRoleRequestFormSchema
>;
export type AdminRoleRequestOutput = z.infer<typeof adminRoleRequestSchema>;
export type ListRoleRequestsInput = z.infer<typeof listRoleRequestsSchema>;
export type ListRoleChangesInput = z.infer<typeof listRoleChangesSchema>;
