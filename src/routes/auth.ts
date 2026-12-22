import { randomInt } from 'node:crypto';
import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import nodemailer from 'nodemailer';
import rateLimit, { ipKeyGenerator } from 'express-rate-limit';
import { PrismaClient } from '@prisma/client';
import { wrap } from '../middleware/wrap.js';
import { authenticate, AuthRequest } from '../middleware/auth.js';

const emailOrIp = (req: Request) =>
  (typeof req.body?.email === 'string' && req.body.email.toLowerCase().trim()) || ipKeyGenerator(req.ip ?? '');

const emailAndIp = (req: Request) => `${emailOrIp(req)}|${ipKeyGenerator(req.ip ?? '')}`;
const limit = (minutes: number, max: number, keyGenerator: (req: Request) => string, error: string, onlyFailures = false) => rateLimit({
  windowMs: minutes * 60 * 1000, max, keyGenerator, message: { error },
  skipSuccessfulRequests: onlyFailures, standardHeaders: true, legacyHeaders: false,
});

// The tight limit is per account AND address, so a stranger can't lock someone
// out by guessing. The loose one stops guessing spread over many addresses.
const LOGIN_ERROR = 'Too many login attempts. Please try again in 15 minutes.';
const loginLimiter = [limit(15, 5, emailAndIp, LOGIN_ERROR, true), limit(15, 100, emailOrIp, LOGIN_ERROR, true)];
const FORGOT_ERROR = 'Too many reset requests. Please try again in 1 hour.';
const forgotPasswordLimiter = [limit(60, 3, emailAndIp, FORGOT_ERROR), limit(60, 10, emailOrIp, FORGOT_ERROR)];

// The reset code is only 6 digits, so guesses are capped: 5 from one place, and 20
// for the account in all, so one stranger can't use up the owner's attempts.
const RESET_ERROR = 'Too many attempts. Please try again in 15 minutes.';
const resetPasswordLimiter = [limit(15, 5, emailAndIp, RESET_ERROR), limit(15, 20, emailOrIp, RESET_ERROR)];

const router  = Router();
const prisma  = new PrismaClient();
const SECRET  = process.env.JWT_SECRET || 'dev-secret-change-in-production';

const mailer = nodemailer.createTransport({
  host:   process.env.SMTP_HOST   || 'smtp.gmail.com',
  port:   Number(process.env.SMTP_PORT   || 587),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

function makeToken(userId: string) {
  return jwt.sign({ userId }, SECRET, { expiresIn: '30d' });
}

// POST /api/auth/signup
router.post('/signup', wrap(async (req: Request, res: Response) => {
  const { name, email, password } = req.body;
  if ([name, email, password].some(v => typeof v !== 'string' || !v.trim())) {
    res.status(400).json({ error: 'Name, email and password are required.' }); return;
  }
  if (password.length < 6) {
    res.status(400).json({ error: 'Password must be at least 6 characters.' }); return;
  }
  const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (existing) { res.status(409).json({ error: 'An account with this email already exists.' }); return; }

  const hashed = await bcrypt.hash(password, 10);
  const user   = await prisma.user.create({
    data: { name: name.trim(), email: email.toLowerCase(), password: hashed },
  });
  res.json({ token: makeToken(user.id), user: { id: user.id, name: user.name, email: user.email, hasOnboarded: user.hasOnboarded } });
}));

// POST /api/auth/login
router.post('/login', loginLimiter, wrap(async (req: Request, res: Response) => {
  const { email, password } = req.body;
  if ([email, password].some(v => typeof v !== 'string' || !v)) { res.status(400).json({ error: 'Email and password are required.' }); return; }

  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (!user) { res.status(401).json({ error: 'Incorrect email or password.' }); return; }

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) { res.status(401).json({ error: 'Incorrect email or password.' }); return; }

  res.json({ token: makeToken(user.id), user: { id: user.id, name: user.name, email: user.email, hasOnboarded: user.hasOnboarded } });
}));

// POST /api/auth/forgot-password — send 6-digit OTP to email
router.post('/forgot-password', forgotPasswordLimiter, wrap(async (req: Request, res: Response) => {
  const { email } = req.body;
  if (typeof email !== 'string' || !email) { res.status(400).json({ error: 'Email is required.' }); return; }

  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  // Always respond OK to avoid user enumeration
  if (!user) { res.json({ ok: true }); return; }

  const otp     = randomInt(100000, 1000000).toString();
  const hashed  = await bcrypt.hash(otp, 10);
  const expiry  = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

  await prisma.user.update({
    where: { id: user.id },
    data:  { resetOtp: hashed, resetOtpExpiry: expiry },
  });

  await mailer.sendMail({
    from:    process.env.SMTP_FROM || process.env.SMTP_USER,
    to:      user.email,
    subject: 'EatSurely — Password Reset Code',
    text:    `Your password reset code is: ${otp}\n\nThis code expires in 15 minutes. If you didn't request this, ignore this email.`,
    html:    `<p>Your EatSurely password reset code is:</p><h2 style="letter-spacing:6px">${otp}</h2><p>This code expires in 15 minutes.</p>`,
  });

  res.json({ ok: true });
}));

// POST /api/auth/reset-password — verify OTP and set new password
router.post('/reset-password', resetPasswordLimiter, wrap(async (req: Request, res: Response) => {
  const { email, otp, newPassword } = req.body;
  if ([email, otp, newPassword].some(v => typeof v !== 'string' || !v)) {
    res.status(400).json({ error: 'Email, code and new password are required.' }); return;
  }
  if (newPassword.length < 6) {
    res.status(400).json({ error: 'Password must be at least 6 characters.' }); return;
  }

  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (!user || !user.resetOtp || !user.resetOtpExpiry) {
    res.status(400).json({ error: 'Invalid or expired code.' }); return;
  }
  if (new Date() > user.resetOtpExpiry) {
    res.status(400).json({ error: 'This code has expired. Please request a new one.' }); return;
  }

  const valid = await bcrypt.compare(otp, user.resetOtp);
  if (!valid) { res.status(400).json({ error: 'Incorrect code.' }); return; }

  const hashed = await bcrypt.hash(newPassword, 10);
  await prisma.user.update({
    where: { id: user.id },
    data:  { password: hashed, resetOtp: null, resetOtpExpiry: null },
  });

  res.json({ ok: true });
}));

// POST /api/auth/onboard — mark user as onboarded after questionnaire
router.post('/onboard', authenticate, wrap(async (req: AuthRequest, res: Response) => {
  await prisma.user.update({ where: { id: req.userId }, data: { hasOnboarded: true } });
  res.json({ ok: true });
}));

// DELETE /api/auth/account — permanently delete account and all associated data
router.delete('/account', authenticate, wrap(async (req: AuthRequest, res: Response) => {
  await prisma.user.delete({ where: { id: req.userId } });
  res.json({ ok: true });
}));

export default router;
