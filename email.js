const nodemailer = require('nodemailer');

// Create reusable transporter with Hostinger SMTP
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.hostinger.com',
  port: parseInt(process.env.SMTP_PORT, 10) || 465,
  secure: true, // true for port 465 (SSL)
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

/**
 * Send a beta welcome email with the unique code.
 *
 * @param {string} to - Recipient email address
 * @param {string} name - Recipient name (can be empty)
 * @param {string} betaCode - The unique beta code (e.g. BETA-A7X9K2)
 */
async function sendBetaWelcomeEmail(to, name, betaCode) {
  const greeting = name ? `Hi ${name},` : 'Hi there,';

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    </head>
    <body style="margin: 0; padding: 0; background-color: #f4f4f5; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
      <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f4f4f5; padding: 40px 20px;">
        <tr>
          <td align="center">
            <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.06);">
              <!-- Header -->
              <tr>
                <td style="background-color: #18181b; padding: 32px 40px; text-align: center;">
                  <h1 style="margin: 0; color: #ffffff; font-size: 24px; font-weight: 700; letter-spacing: -0.5px;">
                    Selfnode
                  </h1>
                </td>
              </tr>
              <!-- Body -->
              <tr>
                <td style="padding: 40px;">
                  <p style="margin: 0 0 16px; color: #18181b; font-size: 16px; line-height: 1.6;">
                    ${greeting}
                  </p>
                  <p style="margin: 0 0 16px; color: #18181b; font-size: 16px; line-height: 1.6;">
                    Welcome to the <strong>Selfnode Beta Program</strong>! We're thrilled to have you on board as one of our early adopters.
                  </p>
                  <p style="margin: 0 0 24px; color: #18181b; font-size: 16px; line-height: 1.6;">
                    Here is your unique beta access code:
                  </p>
                  <!-- Code Box -->
                  <table width="100%" cellpadding="0" cellspacing="0">
                    <tr>
                      <td align="center">
                        <div style="display: inline-block; background-color: #f4f4f5; border: 2px dashed #d4d4d8; border-radius: 8px; padding: 20px 40px; text-align: center;">
                          <span style="font-family: 'Courier New', Courier, monospace; font-size: 28px; font-weight: 700; color: #18181b; letter-spacing: 3px;">
                            ${betaCode}
                          </span>
                        </div>
                      </td>
                    </tr>
                  </table>
                  <p style="margin: 24px 0 16px; color: #52525b; font-size: 14px; line-height: 1.6;">
                    Please save this code securely. You will need it to activate your account when Selfnode officially launches.
                  </p>
                  <p style="margin: 0 0 16px; color: #18181b; font-size: 16px; line-height: 1.6;">
                    As a beta member, you'll get early access to new features and the opportunity to shape the product with your feedback.
                  </p>
                  <p style="margin: 0; color: #18181b; font-size: 16px; line-height: 1.6;">
                    Stay tuned — we'll be in touch soon with next steps.
                  </p>
                </td>
              </tr>
              <!-- Footer -->
              <tr>
                <td style="background-color: #fafafa; padding: 24px 40px; border-top: 1px solid #e4e4e7; text-align: center;">
                  <p style="margin: 0; color: #a1a1aa; font-size: 13px; line-height: 1.5;">
                    &copy; ${new Date().getFullYear()} Selfnode. All rights reserved.
                  </p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;

  const mailOptions = {
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to,
    subject: 'Welcome to the Selfnode Beta Program!',
    html,
  };

  return transporter.sendMail(mailOptions);
}

/**
 * Send a reminder email with the existing beta code (for duplicate signups).
 *
 * @param {string} to - Recipient email address
 * @param {string} name - Recipient name (can be empty)
 * @param {string} betaCode - The existing beta code
 */
async function sendBetaReminderEmail(to, name, betaCode) {
  const greeting = name ? `Hi ${name},` : 'Hi there,';

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    </head>
    <body style="margin: 0; padding: 0; background-color: #f4f4f5; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
      <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f4f4f5; padding: 40px 20px;">
        <tr>
          <td align="center">
            <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.06);">
              <!-- Header -->
              <tr>
                <td style="background-color: #18181b; padding: 32px 40px; text-align: center;">
                  <h1 style="margin: 0; color: #ffffff; font-size: 24px; font-weight: 700; letter-spacing: -0.5px;">
                    Selfnode
                  </h1>
                </td>
              </tr>
              <!-- Body -->
              <tr>
                <td style="padding: 40px;">
                  <p style="margin: 0 0 16px; color: #18181b; font-size: 16px; line-height: 1.6;">
                    ${greeting}
                  </p>
                  <p style="margin: 0 0 16px; color: #18181b; font-size: 16px; line-height: 1.6;">
                    It looks like you've already signed up for the <strong>Selfnode Beta Program</strong>. No worries — here's your beta access code again in case you need it:
                  </p>
                  <!-- Code Box -->
                  <table width="100%" cellpadding="0" cellspacing="0">
                    <tr>
                      <td align="center">
                        <div style="display: inline-block; background-color: #f4f4f5; border: 2px dashed #d4d4d8; border-radius: 8px; padding: 20px 40px; text-align: center;">
                          <span style="font-family: 'Courier New', Courier, monospace; font-size: 28px; font-weight: 700; color: #18181b; letter-spacing: 3px;">
                            ${betaCode}
                          </span>
                        </div>
                      </td>
                    </tr>
                  </table>
                  <p style="margin: 24px 0 16px; color: #52525b; font-size: 14px; line-height: 1.6;">
                    Please save this code securely. You will need it to activate your account when Selfnode officially launches.
                  </p>
                  <p style="margin: 0; color: #18181b; font-size: 16px; line-height: 1.6;">
                    If you have any questions, feel free to reach out. We're excited to have you with us!
                  </p>
                </td>
              </tr>
              <!-- Footer -->
              <tr>
                <td style="background-color: #fafafa; padding: 24px 40px; border-top: 1px solid #e4e4e7; text-align: center;">
                  <p style="margin: 0; color: #a1a1aa; font-size: 13px; line-height: 1.5;">
                    &copy; ${new Date().getFullYear()} Selfnode. All rights reserved.
                  </p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;

  const mailOptions = {
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to,
    subject: 'Your Selfnode Beta Code',
    html,
  };

  return transporter.sendMail(mailOptions);
}

module.exports = { sendBetaWelcomeEmail, sendBetaReminderEmail };
