import nodemailer from 'nodemailer';

interface OtpRecord {
  code: string;
  expiresAt: number;
  verified: boolean;
  channel: 'email' | 'phone';
}

const OTP_TTL_MS = 10 * 60 * 1000; // 10 minutes
const otpStore = new Map<string, OtpRecord>();

function normalizeKey(target: string, channel: 'email' | 'phone'): string {
  const clean = channel === 'email'
    ? target.trim().toLowerCase()
    : target.replace(/\D/g, '').slice(-10);
  return `${channel}:${clean}`;
}

function generateSixDigitOtp(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}

async function getTransporter() {
  if (process.env.SMTP_USER && process.env.SMTP_PASS) {
    return {
      mode: 'smtp' as const,
      transporter: nodemailer.createTransport({
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port: Number(process.env.SMTP_PORT || 587),
        secure: process.env.SMTP_SECURE === 'true',
        connectionTimeout: 8000,
        greetingTimeout: 8000,
        socketTimeout: 10000,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      }),
    };
  }

  return { mode: 'none' as const, transporter: null };
}

function buildOtpHtml(code: string, purposeLabel: string): string {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px;">
      <h2 style="color: #0f2544; margin: 0 0 8px;">GramEase Digital Gram Panchayat</h2>
      <p style="color: #475569; font-size: 14px;">Use the one-time password below to verify your email for <strong>${purposeLabel}</strong>:</p>
      <div style="background: #f1f5f9; border-radius: 8px; padding: 14px; text-align: center; font-size: 28px; font-weight: bold; letter-spacing: 6px; color: #0f2544; margin: 16px 0;">
        ${code}
      </div>
      <p style="color: #64748b; font-size: 12px;">Valid for 10 minutes. Support: <a href="mailto:support@gramease.site">support@gramease.site</a></p>
    </div>
  `;
}

async function sendViaHttpsProvider(
  to: string,
  subject: string,
  text: string,
  html: string,
  code: string
): Promise<'brevo' | 'resend' | 'gas' | null> {
  // 1. Brevo HTTP API (Port 443, 300 free emails/day, works with Gmail sender)
  if (process.env.BREVO_API_KEY) {
    const senderEmail = process.env.SMTP_USER || 'paras.jagadish.patil@gmail.com';
    const r = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': process.env.BREVO_API_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        sender: { name: 'GramEase Verification', email: senderEmail },
        to: [{ email: to }],
        subject,
        htmlContent: html,
        textContent: text,
      }),
    });
    if (r.ok) return 'brevo';
    console.warn('[OTP] Brevo API failed:', r.status, await r.text());
  }

  // 2. Resend HTTP API (Port 443, 3000 free emails/month)
  if (process.env.RESEND_API_KEY) {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: process.env.RESEND_FROM || 'GramEase <onboarding@resend.dev>',
        to: [to],
        subject,
        html,
        text,
      }),
    });
    if (r.ok) return 'resend';
    console.warn('[OTP] Resend API failed:', r.status, await r.text());
  }

  // 3. Google Apps Script HTTPS Mail Webhook (Port 443, free via your own Gmail)
  if (process.env.GAS_MAIL_WEBHOOK_URL) {
    const r = await fetch(process.env.GAS_MAIL_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ to, subject, text, html, code }),
    });
    if (r.ok) return 'gas';
    console.warn('[OTP] GAS webhook failed:', r.status, await r.text());
  }

  return null;
}

export async function sendEmailOtp(
  email: string,
  purposeLabel: string = 'Account Registration'
): Promise<{ sent: boolean; mode: 'smtp' | 'brevo' | 'resend' | 'gas' | 'failed'; error?: string }> {
  const code = generateSixDigitOtp();
  const cleanEmail = email.trim().toLowerCase();
  const key = normalizeKey(cleanEmail, 'email');
  otpStore.set(key, {
    code,
    expiresAt: Date.now() + OTP_TTL_MS,
    verified: false,
    channel: 'email',
  });

  const subject = `GramEase OTP Verification (${code}) — ${purposeLabel}`;
  const text = `Your GramEase verification OTP is ${code}. It is valid for 10 minutes. Do not share this code with anyone.`;
  const html = buildOtpHtml(code, purposeLabel);

  // Prefer HTTPS port-443 providers first (never blocked on Render free tier)
  const httpsMode = await sendViaHttpsProvider(cleanEmail, subject, text, html, code);
  if (httpsMode) {
    return { sent: true, mode: httpsMode };
  }

  // Fallback to SMTP (works locally and on VPS with open ports 587/465)
  const { mode, transporter } = await getTransporter();
  if (!transporter) {
    return {
      sent: false,
      mode: 'failed',
      error: 'Email service not configured. Add BREVO_API_KEY, RESEND_API_KEY, or GAS_MAIL_WEBHOOK_URL (HTTPS) on Render.',
    };
  }

  try {
    await transporter.sendMail({
      from: process.env.SMTP_FROM || `"GramEase Verification" <${process.env.SMTP_USER || 'no-reply@gramease.site'}>`,
      to: cleanEmail,
      subject,
      text,
      html,
    });

    return { sent: true, mode: 'smtp' };
  } catch (err: any) {
    console.warn('[OTP] SMTP send failed:', err?.message || err);
    return {
      sent: false,
      mode: 'failed',
      error: 'SMTP connection timed out (Render blocks outbound ports 465/587). Configure BREVO_API_KEY, RESEND_API_KEY, or GAS_MAIL_WEBHOOK_URL over HTTPS.',
    };
  }
}

export function sendPhoneOtp(phone: string): { sent: boolean; mode: 'demo'; devOtp: string } {
  const code = generateSixDigitOtp();
  const key = normalizeKey(phone, 'phone');
  otpStore.set(key, {
    code,
    expiresAt: Date.now() + OTP_TTL_MS,
    verified: false,
    channel: 'phone',
  });
  console.log(`[OTP Demo] Phone OTP for ${phone}: ${code}`);
  return { sent: true, mode: 'demo', devOtp: code };
}

export function verifyOtp(
  target: string,
  code: string,
  channel: 'email' | 'phone'
): { valid: boolean; message: string } {
  const key = normalizeKey(target, channel);
  const record = otpStore.get(key);
  if (!record) {
    return { valid: false, message: 'No OTP requested for this contact. Please send OTP first.' };
  }
  if (Date.now() > record.expiresAt) {
    otpStore.delete(key);
    return { valid: false, message: 'OTP has expired. Please request a new OTP.' };
  }
  if (record.code !== code.trim()) {
    return { valid: false, message: 'Invalid OTP code. Please check and try again.' };
  }
  record.verified = true;
  otpStore.set(key, record);
  return { valid: true, message: `${channel === 'email' ? 'Email' : 'Phone'} verified successfully.` };
}

export function isOtpVerified(target: string, channel: 'email' | 'phone'): boolean {
  const key = normalizeKey(target, channel);
  const record = otpStore.get(key);
  if (!record) return false;
  if (Date.now() > record.expiresAt) {
    otpStore.delete(key);
    return false;
  }
  return record.verified;
}

export function clearOtp(target: string, channel: 'email' | 'phone'): void {
  otpStore.delete(normalizeKey(target, channel));
}
