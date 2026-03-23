/**
 * Authentication Routes
 * Handles register, login, Google OAuth, token refresh and logout.
 * @author Nishitha Thatha Anil
 *
 * All request bodies are validated by Zod before reaching handler logic —
 * no manual sanitise() calls or field-presence checks needed.
 * Responses use camelCase field names throughout.
 */

import express, { Request, Response, Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { OAuth2Client } from 'google-auth-library';

import { JwtPayload } from '../types/index.js';
import User from '../models/user.model.js';
import authenticate from '../middleware/authenticate.js';
import { validate } from '../middleware/validate.js';
import {
  RegisterSchema,
  RegisterInput,
  LoginSchema,
  LoginInput,
  GoogleAuthSchema,
  RefreshSchema,
  ForgotPasswordSchema,
  ForgotPasswordInput,
  VerifyResetTokenSchema,
  VerifyResetTokenInput,
  ResetPasswordSchema,
  ResetPasswordInput,
  VerifyEmailSchema,
  VerifyEmailInput,
  ResendVerificationSchema,
  ResendVerificationInput,
  SetupPasswordSchema,
  SetupPasswordInput,
} from '../schemas/auth.schema.js';
import { sendVerificationEmail, sendPasswordResetEmail } from '../config/email.js';

const router: Router = express.Router();

// ── Environment ───────────────────────────────────────────────────────────────

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  console.error('FATAL: JWT_SECRET is not set');
  process.exit(1);
}

const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || JWT_SECRET;
const IS_PROD = process.env.NODE_ENV === 'production';

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
if (!GOOGLE_CLIENT_ID)
  console.warn('WARNING: GOOGLE_CLIENT_ID not set — /api/auth/google returns 503');
const googleClient = GOOGLE_CLIENT_ID ? new OAuth2Client(GOOGLE_CLIENT_ID) : null;

const clientError = (err: Error): string => (IS_PROD ? 'Internal server error' : err.message);

// ── Token helper ──────────────────────────────────────────────────────────────

const generateTokens = async (user: { id: string; username: string; userType: string }) => {
  const accessToken = jwt.sign(
    { id: user.id, username: user.username, userType: user.userType },
    JWT_SECRET!,
    { expiresIn: '15m' },
  );
  const refreshToken = jwt.sign({ id: user.id }, JWT_REFRESH_SECRET, { expiresIn: '7d' });
  await User.setRefreshToken(user.id, refreshToken);
  return { accessToken, refreshToken };
};

// ── Shared user response shape ────────────────────────────────────────────────

const toUserResponse = (user: Record<string, unknown>) => ({
  id: user.id,
  email: user.email,
  username: user.username,
  name: user.name,
  avatarUrl: user.avatarUrl,
  bio: user.bio,
  sdgPoints: user.sdgPoints,
  userType: user.userType,
  isVerified: user.isVerified,
  passwordSetupRequired: user.passwordSetupRequired,
});

// ── POST /api/auth/register ───────────────────────────────────────────────────

router.post('/register', validate(RegisterSchema), async (req: Request, res: Response) => {
  try {
    const { email, username, password, name } = req.body as RegisterInput;

    // Duplicate checks
    if (await User.findByEmail(email)) {
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }
    if (await User.findByUsername(username)) {
      return res.status(400).json({ success: false, message: 'Username already taken' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({ email, username, password: hashedPassword, name });

    const { accessToken, refreshToken } = await generateTokens(
      user as { id: string; username: string; userType: string },
    );

    return res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        user: toUserResponse(user as Record<string, unknown>),
        access_token: accessToken,
        refresh_token: refreshToken,
      },
    });
  } catch (error: unknown) {
    console.error('Registration error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error during registration',
      error: clientError(error as Error),
    });
  }
});

// ── POST /api/auth/login ──────────────────────────────────────────────────────

router.post('/login', validate(LoginSchema), async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body as LoginInput;

    const user = await User.findByEmail(email);
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    if (!user.password) {
      return res.status(401).json({
        success: false,
        message: 'This account uses Google sign-in. Please log in with Google.',
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const { accessToken, refreshToken } = await generateTokens(user);

    return res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: toUserResponse(user as unknown as Record<string, unknown>),
        access_token: accessToken,
        refresh_token: refreshToken,
      },
    });
  } catch (error: unknown) {
    console.error('Login error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error during login',
      error: clientError(error as Error),
    });
  }
});

// ── POST /api/auth/google ─────────────────────────────────────────────────────

router.post('/google', validate(GoogleAuthSchema), async (req: Request, res: Response) => {
  try {
    if (!googleClient) {
      return res.status(503).json({ success: false, message: 'Google OAuth is not configured' });
    }

    const { credential } = req.body as { credential: string };

    let payload;
    try {
      const ticket = await googleClient.verifyIdToken({
        idToken: credential,
        audience: GOOGLE_CLIENT_ID,
      });
      payload = ticket.getPayload();
    } catch {
      return res.status(401).json({ success: false, message: 'Invalid Google credential' });
    }

    if (!payload) {
      return res
        .status(401)
        .json({ success: false, message: 'Could not decode Google credential' });
    }

    const googleId = payload.sub!;
    const email = payload.email;
    const name = payload.name || (email ?? '').split('@')[0];
    const avatarUrl = payload.picture ?? null;

    if (!email) {
      return res
        .status(400)
        .json({ success: false, message: 'Google account has no email address' });
    }

    let user: Record<string, unknown> | undefined = (await User.findByGoogleId(
      googleId,
    )) as unknown as Record<string, unknown> | undefined;

    if (!user) {
      const existing = await User.findByEmail(email);
      if (existing) {
        return res.status(400).json({
          success: false,
          message: 'Email already registered with password login. Please use regular login.',
        });
      }

      const username = `${email.split('@')[0]}_${Math.random().toString(36).slice(2, 7)}`;
      user = (await User.create({
        email,
        username,
        password: null,
        name,
        avatarUrl,
        googleId,
        userType: 'USER',
        passwordSetupRequired: false,
      })) as unknown as Record<string, unknown>;
    }

    const { accessToken, refreshToken } = await generateTokens(
      user as { id: string; username: string; userType: string },
    );

    return res.json({
      success: true,
      message: 'Google authentication successful',
      data: {
        user: toUserResponse(user),
        access_token: accessToken,
        refresh_token: refreshToken,
      },
    });
  } catch (error: unknown) {
    console.error('Google OAuth error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error during Google authentication',
      error: clientError(error as Error),
    });
  }
});

// ── POST /api/auth/verify — validate Bearer token and return user ─────────────

router.post('/verify', async (req: Request, res: Response) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ success: false, message: 'No token provided' });
    }

    const decoded = jwt.verify(token, JWT_SECRET!) as JwtPayload;
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid token' });
    }

    return res.json({
      success: true,
      data: { user: toUserResponse(user as unknown as Record<string, unknown>) },
    });
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
});

// ── POST /api/auth/refresh — rotate tokens ────────────────────────────────────

router.post('/refresh', validate(RefreshSchema), async (req: Request, res: Response) => {
  const { refresh_token } = req.body as { refresh_token: string };

  try {
    const decoded = jwt.verify(refresh_token, JWT_REFRESH_SECRET) as JwtPayload;

    const valid = await User.verifyRefreshToken(decoded.id, refresh_token);
    if (!valid) {
      return res.status(401).json({ success: false, message: 'Invalid refresh token' });
    }

    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ success: false, message: 'User not found' });
    }

    const { accessToken, refreshToken: newRefreshToken } = await generateTokens(
      user as unknown as { id: string; username: string; userType: string },
    );

    return res.json({
      success: true,
      data: {
        access_token: accessToken,
        refresh_token: newRefreshToken,
      },
    });
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid or expired refresh token' });
  }
});

// ── POST /api/auth/logout — revoke refresh token ──────────────────────────────

router.post('/logout', authenticate, async (req: Request, res: Response) => {
  try {
    await User.clearRefreshToken(req.user!.id);
    return res.json({ success: true, message: 'Logged out successfully' });
  } catch (error: unknown) {
    return res.status(500).json({
      success: false,
      message: 'Error during logout',
      error: clientError(error as Error),
    });
  }
});

// ── Google OAuth split aliases (CoGs compatibility) ───────────────────────────
// CoGs separates /google/login and /google/signup — both use identical logic
// (upsert by googleId). Point them both at the same inline handler.

const googleOAuthHandler = router.stack.find((layer) => layer.route?.path === '/google')?.route
  ?.stack[0]?.handle;

if (googleOAuthHandler) {
  router.post('/google/login', validate(GoogleAuthSchema), googleOAuthHandler);
  router.post('/google/signup', validate(GoogleAuthSchema), googleOAuthHandler);
}

// ── POST /api/auth/forgot-password ────────────────────────────────────────────

router.post(
  '/forgot-password',
  validate(ForgotPasswordSchema),
  async (req: Request, res: Response) => {
    const { email } = req.body as ForgotPasswordInput;
    // Always return success to prevent email enumeration
    const OK = () =>
      res.json({ success: true, message: 'If that email is registered you will receive a link.' });

    try {
      const user = await User.findByEmail(email);
      if (!user) return OK();

      const rawToken = crypto.randomBytes(32).toString('hex');
      const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

      await User.setPasswordResetToken(user.id, tokenHash, expiresAt);

      const resetUrl = `${process.env.FRONTEND_URL ?? 'http://localhost:3002'}/reset-password?token=${rawToken}`;
      await sendPasswordResetEmail(email, resetUrl);

      return OK();
    } catch (error: unknown) {
      console.error('Forgot password error:', error);
      return OK(); // Never leak errors on this endpoint
    }
  },
);

// ── POST /api/auth/verify-reset-token ─────────────────────────────────────────

router.post(
  '/verify-reset-token',
  validate(VerifyResetTokenSchema),
  async (req: Request, res: Response) => {
    const { token } = req.body as VerifyResetTokenInput;
    try {
      const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
      const user = await User.findByPasswordResetToken(tokenHash);
      if (!user) {
        return res.status(400).json({ success: false, message: 'Invalid or expired reset token' });
      }
      return res.json({ success: true, message: 'Token is valid' });
    } catch (error: unknown) {
      console.error('Verify reset token error:', error);
      return res.status(500).json({ success: false, message: clientError(error as Error) });
    }
  },
);

// ── POST /api/auth/reset-password ─────────────────────────────────────────────

router.post(
  '/reset-password',
  validate(ResetPasswordSchema),
  async (req: Request, res: Response) => {
    const { token, password } = req.body as ResetPasswordInput;
    try {
      const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
      const user = await User.findByPasswordResetToken(tokenHash);
      if (!user) {
        return res.status(400).json({ success: false, message: 'Invalid or expired reset token' });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      await User.setPassword(user.id, hashedPassword);
      await User.clearPasswordResetToken(user.id);

      return res.json({ success: true, message: 'Password reset successfully. Please log in.' });
    } catch (error: unknown) {
      console.error('Reset password error:', error);
      return res.status(500).json({ success: false, message: clientError(error as Error) });
    }
  },
);

// ── POST /api/auth/verify-email ───────────────────────────────────────────────

router.post('/verify-email', validate(VerifyEmailSchema), async (req: Request, res: Response) => {
  const { code } = req.body as VerifyEmailInput;
  try {
    const codeHash = crypto.createHash('sha256').update(code).digest('hex');
    const user = await User.findByVerificationCode(codeHash);
    if (!user) {
      return res
        .status(400)
        .json({ success: false, message: 'Invalid or expired verification code' });
    }
    await User.verifyEmail(user.id);
    return res.json({ success: true, message: 'Email verified successfully' });
  } catch (error: unknown) {
    console.error('Verify email error:', error);
    return res.status(500).json({ success: false, message: clientError(error as Error) });
  }
});

// ── POST /api/auth/resend-verification ───────────────────────────────────────

router.post(
  '/resend-verification',
  validate(ResendVerificationSchema),
  async (req: Request, res: Response) => {
    const { email } = req.body as ResendVerificationInput;
    const OK = () =>
      res.json({
        success: true,
        message: 'If that email is registered and unverified you will receive a code.',
      });
    try {
      const user = await User.findByEmail(email);
      if (!user || user.isVerified) return OK();

      const code = Math.floor(100000 + Math.random() * 900000).toString(); // 6-digit
      const codeHash = crypto.createHash('sha256').update(code).digest('hex');
      const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

      await User.setVerificationCode(user.id, codeHash, expiresAt);
      await sendVerificationEmail(email, code);

      return OK();
    } catch (error: unknown) {
      console.error('Resend verification error:', error);
      return OK();
    }
  },
);

// ── POST /api/auth/setup-password — OAuth users setting their first password ──

router.post(
  '/setup-password',
  authenticate,
  validate(SetupPasswordSchema),
  async (req: Request, res: Response) => {
    const { password } = req.body as SetupPasswordInput;
    try {
      // findByEmail returns the full row including password — needed to check if already set
      const fullUser = await User.findByEmail((await User.findById(req.user!.id))?.email ?? '');
      if (!fullUser) {
        return res.status(404).json({ success: false, message: 'User not found' });
      }
      if (fullUser.password) {
        return res
          .status(400)
          .json({ success: false, message: 'Password already set. Use reset-password instead.' });
      }
      const hashedPassword = await bcrypt.hash(password, 10);
      const updated = await User.setPassword(req.user!.id, hashedPassword);
      return res.json({ success: true, message: 'Password set successfully', data: updated });
    } catch (error: unknown) {
      console.error('Setup password error:', error);
      return res.status(500).json({ success: false, message: clientError(error as Error) });
    }
  },
);

export default router;
