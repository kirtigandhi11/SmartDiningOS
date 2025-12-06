/**
 * Test script for Twilio WhatsApp (Free Sandbox)
 * Run with: npx tsx scripts/test-twilio-whatsapp.ts
 * 
 * Setup Twilio Sandbox:
 * 1. Sign up at https://www.twilio.com/try-twilio
 * 2. Get Account SID and Auth Token
 * 3. Go to Messaging → Try it out → Send a WhatsApp message
 * 4. Join sandbox by sending code to +1 415 523 8886
 * 5. Add credentials to .env
 */

import * as dotenv from "dotenv";
dotenv.config({ path: ".env" });

const twilio = require("twilio");

async function testTwilioWhatsApp() {
  try {
    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const fromNumber = process.env.TWILIO_PHONE_NUMBER || "+14155238886"; // Sandbox number
    const toNumber = process.env.TEST_PHONE_NUMBER || "+1234567890"; // Your verified sandbox number

    if (!accountSid || !authToken) {
      console.error("❌ TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN must be set in .env");
      console.log("\n📝 Setup instructions:");
      console.log("1. Sign up at https://www.twilio.com/try-twilio");
      console.log("2. Get Account SID and Auth Token from dashboard");
      console.log("3. Go to Messaging → Try it out → Send a WhatsApp message");
      console.log("4. Join sandbox by sending code to +1 415 523 8886");
      console.log("5. Add to .env:");
      console.log("   TWILIO_ACCOUNT_SID=your-account-sid");
      console.log("   TWILIO_AUTH_TOKEN=your-auth-token");
      console.log("   TWILIO_PHONE_NUMBER=+14155238886");
      console.log("   TEST_PHONE_NUMBER=+your-verified-number");
      process.exit(1);
    }

    const client = twilio(accountSid, authToken);
    const testOTP = Math.floor(100000 + Math.random() * 900000).toString();

    console.log("📱 Testing Twilio WhatsApp...");
    console.log(`From: ${fromNumber}`);
    console.log(`To: ${toNumber}`);
    console.log(`OTP: ${testOTP}`);

    const message = await client.messages.create({
      from: `whatsapp:${fromNumber}`,
      to: `whatsapp:${toNumber}`,
      body: `Your SmartDiningOS verification code is: ${testOTP}. This code expires in 10 minutes.`,
    });

    console.log("\n✅ WhatsApp message sent successfully!");
    console.log("📬 Message SID:", message.sid);
    console.log(`📧 Check WhatsApp on: ${toNumber}`);
    console.log("\n💡 Note: In Twilio Sandbox, you can only send to verified numbers.");
    console.log("   For production, get WhatsApp Business API approval.");
  } catch (error: any) {
    console.error("\n❌ Failed to send WhatsApp message:");
    console.error("Error:", error.message);
    
    if (error.code === 21211) {
      console.error("\n💡 This number is not in your Twilio Sandbox.");
      console.error("   Join sandbox by sending code to +1 415 523 8886");
    } else if (error.code === 20003) {
      console.error("\n💡 Invalid credentials. Check TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN");
    }
    
    process.exit(1);
  }
}

testTwilioWhatsApp();

