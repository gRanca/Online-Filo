import nodemailer from "nodemailer";

// SMTP ayarları .env'den alınır. Yoksa Ethereal (test) kullanılır.
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.ethereal.email",
  port: parseInt(process.env.SMTP_PORT || "587"),
  secure: process.env.SMTP_SECURE === "true",
  auth: {
    user: process.env.SMTP_USER || "",
    pass: process.env.SMTP_PASS || "",
  },
});

export async function sendPasswordResetEmail(to: string, tempPassword: string) {
  const fromAddress = process.env.SMTP_FROM || "noreply@onlinefilo.com";

  await transporter.sendMail({
    from: `"Online Filo" <${fromAddress}>`,
    to,
    subject: "Şifre Sıfırlama - Online Filo",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px;">
        <h2 style="color: #1a1a2e;">Online Filo - Şifre Sıfırlama</h2>
        <p>Şifreniz sıfırlandı. Yeni geçici şifreniz:</p>
        <div style="background: #f3f4f6; border-radius: 8px; padding: 16px; text-align: center; margin: 16px 0;">
          <code style="font-size: 24px; font-weight: bold; letter-spacing: 2px; color: #1a1a2e;">${tempPassword}</code>
        </div>
        <p style="color: #666;">Bu geçici şifre ile giriş yaptığınızda yeni bir şifre belirlemeniz istenecektir.</p>
        <p style="color: #999; font-size: 12px; margin-top: 24px;">
          Bu maili siz talep etmediyseniz lütfen dikkate almayın.
        </p>
      </div>
    `,
  });
}
