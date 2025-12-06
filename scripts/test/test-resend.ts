/**
 * Test script for Resend email service
 * Run with: npx tsx scripts/test-resend.ts
 */

import { Resend } from "resend";
import * as dotenv from "dotenv";

// Load environment variables
dotenv.config({ path: ".env" });

const resend = new Resend(process.env.RESEND_API_KEY);

async function testResend() {
  try {
    if (!process.env.RESEND_API_KEY) {
      console.error("❌ RESEND_API_KEY is not set in .env file");
      process.exit(1);
    }

    const toEmail = process.env.TEST_EMAIL || "kkgandhi79@gmail.com";
    const fromEmail = process.env.RESEND_FROM_EMAIL || "onboarding@resend.dev";

    console.log("📧 Testing Resend email service...");
    console.log(`From: ${fromEmail}`);
    console.log(`To: ${toEmail}`);

    const result = await resend.emails.send({
      from: fromEmail,
      to: toEmail,
      subject: "Hello World - SmartDiningOS Test",
      html: `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8">
            <style>
              body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
              .container { max-width: 600px; margin: 0 auto; padding: 20px; }
              .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
              .header h1 { color: white; margin: 0; }
              .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
              .success { color: #10b981; font-weight: bold; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h1>SmartDiningOS</h1>
              </div>
              <div class="content">
                <h2>Email Test Successful! ✅</h2>
                <p>Congrats on sending your <strong>first email</strong> with Resend!</p>
                <p class="success">Your Resend API key is working correctly.</p>
                <p>This email confirms that:</p>
                <ul>
                  <li>✅ Resend API key is configured correctly</li>
                  <li>✅ Email service is operational</li>
                  <li>✅ Magic link authentication will work</li>
                </ul>
                <p style="margin-top: 30px; font-size: 12px; color: #666;">
                  Sent from SmartDiningOS Test Script
                </p>
              </div>
            </div>
          </body>
        </html>
      `,
    });

    console.log("✅ Email sent successfully!");
    console.log("📬 Email ID:", result.data?.id || "N/A");
    console.log("📊 Response:", JSON.stringify(result.data, null, 2));
    console.log(`\n📧 Check your inbox at: ${toEmail}`);
  } catch (error: any) {
    console.error("❌ Failed to send email:");
    console.error("Error:", error.message);
    if (error.response) {
      console.error("Response:", JSON.stringify(error.response, null, 2));
    }
    process.exit(1);
  }
}

// Run the test
testResend();

