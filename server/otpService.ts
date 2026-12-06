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
  const user = process.env.SMTP_USER || 'paras.jagadish.patil@gmail.com';
  const pass = process.env.SMTP_PASS;
  if (user && pass) {
    return nodemailer.createTransport({
      service: 'gmail',
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: Number(process.env.SMTP_PORT || 465),
      secure: process.env.SMTP_SECURE ? process.env.SMTP_SECURE === 'true' : true,
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 12000,
      auth: {
        user,
        pass,
      },
    });
  }

  return null;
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

async function sendViaGmailRestApi(
  sender: string,
  to: string,
  subject: string,
  html: string
): Promise<boolean> {
  const clientId = process.env.GMAIL_CLIENT_ID;
  const clientSecret = process.env.GMAIL_CLIENT_SECRET;
  const refreshToken = process.env.GMAIL_REFRESH_TOKEN;
  if (!clientId || !clientSecret || !refreshToken) return false;

  // 1. Exchange refresh token for short-lived access token over HTTPS (443)
  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
      grant_type: 'refresh_token',
    }),
  });

  if (!tokenRes.ok) {
    console.warn('[OTP] Gmail OAuth token refresh failed:', tokenRes.status, await tokenRes.text());
    return false;
  }

  const { access_token } = (await tokenRes.json()) as { access_token?: string };
  if (!access_token) return false;

  // 2. Build RFC 2822 raw email encoded as base64url and send via Gmail REST API (HTTPS 443)
  const rawLines = [
    `From: "GramEase Verification" <${sender}>`,
    `To: ${to}`,
    `Subject: =?UTF-8?B?${Buffer.from(subject, 'utf-8').toString('base64')}?=`,
    'MIME-Version: 1.0',
    'Content-Type: text/html; charset=UTF-8',
    '',
    html,
  ];
  const raw = Buffer.from(rawLines.join('\r\n'), 'utf-8')
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

  const sendRes = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${access_token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ raw }),
  });

  if (!sendRes.ok) {
    console.warn('[OTP] Gmail REST API send failed:', sendRes.status, await sendRes.text());
    return false;
  }

  return true;
}

export async function sendEmailOtp(
  email: string,
  purposeLabel: string = 'Account Registration'
): Promise<{ sent: boolean; mode: 'gmail-api' | 'smtp' | 'failed'; error?: string }> {
  const code = generateSixDigitOtp();
  const cleanEmail = email.trim().toLowerCase();
  const key = normalizeKey(cleanEmail, 'email');
  otpStore.set(key, {
    code,
    expiresAt: Date.now() + OTP_TTL_MS,
    verified: false,
    channel: 'email',
  });

  const sender = process.env.SMTP_USER || 'paras.jagadish.patil@gmail.com';
  const subject = `GramEase OTP Verification (${code}) — ${purposeLabel}`;
  const text = `Your GramEase verification OTP is ${code}. It is valid for 10 minutes. Do not share this code with anyone.`;
  const html = buildOtpHtml(code, purposeLabel);

  // 1. Prefer Gmail REST API over HTTPS (443) — works on Render free tier
  try {
    const sentViaApi = await sendViaGmailRestApi(sender, cleanEmail, subject, html);
    if (sentViaApi) {
      return { sent: true, mode: 'gmail-api' };
    }
  } catch (err: any) {
    console.warn('[OTP] Gmail REST API error:', err?.message || err);
  }

  // 2. Fallback to Gmail SMTP (works locally and on hosts with open ports 465/587)
  const transporter = await getTransporter();
  if (!transporter) {
    return {
      sent: false,
      mode: 'failed',
      error: 'Email service not configured. Set GMAIL_CLIENT_ID, GMAIL_CLIENT_SECRET, and GMAIL_REFRESH_TOKEN on Render.',
    };
  }

  try {
    await transporter.sendMail({
      from: process.env.SMTP_FROM || `"GramEase Verification" <${sender}>`,
      to: cleanEmail,
      subject,
      text,
      html,
    });

    return { sent: true, mode: 'smtp' };
  } catch (err: any) {
    console.warn('[OTP] Gmail SMTP send failed:', err?.message || err);
    return {
      sent: false,
      mode: 'failed',
      error: `Gmail SMTP connection failed (${err?.code || err?.message || 'timeout'}). On Render free tier, set GMAIL_CLIENT_ID, GMAIL_CLIENT_SECRET, and GMAIL_REFRESH_TOKEN for HTTPS Port 443 delivery.`,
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
