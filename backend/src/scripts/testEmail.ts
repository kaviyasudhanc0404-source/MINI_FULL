import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

async function main() {
  if (!env.emailHost || !env.emailPort || !env.emailUser || !env.emailPass) {
    throw new Error('Email env not configured: EMAIL_HOST/EMAIL_PORT/EMAIL_USER/EMAIL_PASS');
  }

  const transporter = nodemailer.createTransport({
    host: env.emailHost,
    port: env.emailPort,
    secure: env.emailSecure,
    auth: { user: env.emailUser, pass: env.emailPass },
    tls: { rejectUnauthorized: false },
    connectionTimeout: 8000,
    greetingTimeout: 8000,
  });

  try {
    await transporter.verify();
    console.log('✅ SMTP verify succeeded');
  } catch (err: any) {
    console.warn('⚠️  SMTP verify failed, proceeding to send:', err?.message || err);
  }

  const to = env.emailUser; // send to self for sanity check
  const info = await transporter.sendMail({
    from: env.emailUser,
    to,
    subject: 'CareAI Test Email',
    text: 'This is a CareAI email transport test. If you received this, SMTP works.',
  });
  console.log('📧 Message sent:', info.messageId);
}

main().catch((err) => {
  console.error('❌ Test email failed:', err);
  process.exit(1);
});


