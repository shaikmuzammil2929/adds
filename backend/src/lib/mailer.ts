import nodemailer from 'nodemailer';

function getTransporter() {
  const smtpHost = process.env.SMTP_HOST || 'smtp.gmail.com';
  const smtpPort = Number(process.env.SMTP_PORT || 465);
  const smtpUser = process.env.SMTP_USER || '';
  const smtpPass = process.env.SMTP_PASS || '';

  if (!smtpUser || !smtpPass) return null;

  return {
    smtpUser,
    transporter: nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    }),
  };
}

export async function sendMail(options: {
  to: string;
  subject: string;
  html: string;
  text?: string;
}): Promise<{ sent: boolean; mode: 'SMTP' | 'UNCONFIGURED' }> {
  const cfg = getTransporter();
  if (!cfg) {
    return { sent: false, mode: 'UNCONFIGURED' };
  }
  await cfg.transporter.sendMail({
    from: `"R ADDS" <${cfg.smtpUser}>`,
    to: options.to,
    subject: options.subject,
    text: options.text,
    html: options.html,
  });
  return { sent: true, mode: 'SMTP' };
}
