/**
 * Auth request schemas — validated and transformed by Zod.
 *
 * Each schema:
 *   1. Validates field presence + format constraints
 *   2. Transforms output (trim whitespace, lowercase email)
 *      so the route handler never receives raw, untrimmed strings.
 *
 * Usage with the validate() middleware:
 *   router.post('/register', validate(RegisterSchema), handler)
 *   const body = req.body as RegisterInput;  // body is already validated + transformed
 */

import { z } from 'zod';

// ── Register ──────────────────────────────────────────────────────────────────

export const RegisterSchema = z
  .object({
    email: z.string().email('Invalid email address'),
    username: z
      .string()
      .min(3, 'Username must be at least 3 characters')
      .max(50, 'Username must be at most 50 characters')
      .regex(/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers and underscores'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .max(128, 'Password is too long'),
    name: z.string().min(1, 'Name is required').max(100, 'Name is too long'),
  })
  .transform((data) => ({
    ...data,
    email: data.email.trim().toLowerCase(),
    username: data.username.trim(),
    name: data.name.trim(),
  }));

// ── Login ─────────────────────────────────────────────────────────────────────

export const LoginSchema = z
  .object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(1, 'Password is required').max(128, 'Password is too long'),
  })
  .transform((data) => ({
    ...data,
    email: data.email.trim().toLowerCase(),
  }));

// ── Google OAuth ──────────────────────────────────────────────────────────────

export const GoogleAuthSchema = z.object({
  credential: z.string().min(1, 'Google credential is required'),
});

// ── Token refresh ─────────────────────────────────────────────────────────────

export const RefreshSchema = z.object({
  refresh_token: z.string().min(1, 'Refresh token is required'),
});

// ── Forgot password ───────────────────────────────────────────────────────────

export const ForgotPasswordSchema = z
  .object({ email: z.string().email('Invalid email address') })
  .transform((d) => ({ email: d.email.trim().toLowerCase() }));

// ── Verify reset token ────────────────────────────────────────────────────────

export const VerifyResetTokenSchema = z.object({
  token: z.string().min(1, 'Token is required'),
});

// ── Reset password ────────────────────────────────────────────────────────────

export const ResetPasswordSchema = z.object({
  token: z.string().min(1, 'Token is required'),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
});

// ── Email verification ────────────────────────────────────────────────────────

export const VerifyEmailSchema = z.object({
  code: z.string().min(1, 'Verification code is required'),
});

export const ResendVerificationSchema = z
  .object({ email: z.string().email('Invalid email address') })
  .transform((d) => ({ email: d.email.trim().toLowerCase() }));

// ── Setup password (OAuth users) ──────────────────────────────────────────────

export const SetupPasswordSchema = z
  .object({
    password: z.string().min(8, 'Password must be at least 8 characters').max(128),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

// ── Inferred TypeScript types ─────────────────────────────────────────────────

export type RegisterInput = z.infer<typeof RegisterSchema>;
export type LoginInput = z.infer<typeof LoginSchema>;
export type GoogleAuthInput = z.infer<typeof GoogleAuthSchema>;
export type RefreshInput = z.infer<typeof RefreshSchema>;
export type ForgotPasswordInput = z.infer<typeof ForgotPasswordSchema>;
export type VerifyResetTokenInput = z.infer<typeof VerifyResetTokenSchema>;
export type ResetPasswordInput = z.infer<typeof ResetPasswordSchema>;
export type VerifyEmailInput = z.infer<typeof VerifyEmailSchema>;
export type ResendVerificationInput = z.infer<typeof ResendVerificationSchema>;
export type SetupPasswordInput = z.infer<typeof SetupPasswordSchema>;
