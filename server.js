require('dotenv').config();
const express = require('express');
const nodemailer = require('nodemailer');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

// ── Email config ──────────────────────────────────────────────
const EMAIL_USER = process.env.EMAIL_USER;
const EMAIL_PASS = process.env.EMAIL_PASS;
const TO_EMAIL   = 'ershashank@gmail.com';

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: { user: EMAIL_USER, pass: EMAIL_PASS },
});

// ── Contact endpoint ──────────────────────────────────────────
app.post('/api/send-mail', async (req, res) => {
  const { name, email, subject, message } = req.body;
  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const mailOptions = {
    from: `"${name}" <${EMAIL_USER}>`,
    to: TO_EMAIL,
    subject: subject || `Portfolio Contact from ${name}`,
    html: `
      <div style="font-family:sans-serif;max-width:560px;margin:auto;padding:24px;border:1px solid #e0e0e0;border-radius:12px;">
        <h2 style="color:#111;margin-bottom:8px;">New Portfolio Message</h2>
        <hr style="border-color:#e0e0e0;margin-bottom:20px;" />
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Subject:</strong> ${subject || '—'}</p>
        <p><strong>Message:</strong></p>
        <p style="background:#f5f5f5;padding:12px;border-radius:8px;">${message.replace(/\n/g, '<br/>')}</p>
      </div>
    `,
    replyTo: email,
  };

  try {
    await transporter.sendMail(mailOptions);
    res.json({ success: true, message: 'Email sent successfully!' });
  } catch (err) {
    console.error('Mail error:', err);
    res.status(500).json({ error: 'Failed to send email. Check server credentials.' });
  }
});

// Local dev
if (require.main === module) {
  const PORT = process.env.PORT || 8765;
  app.listen(PORT, () => console.log(`✅ Portfolio server running at http://localhost:${PORT}`));
}

module.exports = app;
