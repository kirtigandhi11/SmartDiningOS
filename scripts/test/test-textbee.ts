/**
 * Test script for TextBee.dev SMS service
 * Run with: npx tsx scripts/test-textbee.ts
 * 
 * Setup TextBee:
 * 1. Download TextBee app from https://textbee.dev
 * 2. Install on Android device (Android 7.0+)
 * 3. Generate API key in app
 * 4. Scan QR code to connect
 * 5. Add credentials to .env
 */

import * as dotenv from "dotenv";
dotenv.config({ path: ".env" });

import { sendSMSViaTextBee } from "../../core/services/textbee.service";

async function testTextBee() {
  try {
    const apiKey = process.env.TEXTBEE_API_KEY;
    const deviceId = process.env.TEXTBEE_DEVICE_ID;
    const testPhone = process.env.TEST_PHONE_NUMBER || "+1234567890";

    if (!apiKey || !deviceId) {
      console.error("❌ TEXTBEE_API_KEY and TEXTBEE_DEVICE_ID must be set in .env");
      console.log("\n📝 Setup instructions:");
      console.log("1. Download TextBee app from https://textbee.dev");
      console.log("2. Install on Android device (Android 7.0+)");
      console.log("3. Open app and generate API key");
      console.log("4. Scan QR code to connect device");
      console.log("5. Add to .env:");
      console.log("   TEXTBEE_API_KEY=your-api-key");
      console.log("   TEXTBEE_DEVICE_ID=your-device-id");
      console.log("   TEST_PHONE_NUMBER=+your-phone-number");
      console.log("\n💡 Free tier: 50 SMS/day, 300 SMS/month");
      process.exit(1);
    }

    console.log("📱 Testing TextBee SMS service...");
    console.log(`Device ID: ${deviceId}`);
    console.log(`To: ${testPhone}`);

    const testMessage = `Test SMS from SmartDiningOS via TextBee! OTP: ${Math.floor(100000 + Math.random() * 900000)}`;

    const result = await sendSMSViaTextBee(testPhone, testMessage);

    if (result.success) {
      console.log("\n✅ SMS sent successfully via TextBee!");
      console.log(`📧 Check SMS on: ${testPhone}`);
      console.log("\n💡 TextBee uses your Android phone's SMS plan.");
      console.log("   Free tier: 50 SMS/day, 300 SMS/month");
    } else {
      console.error("\n❌ Failed to send SMS:");
      console.error("Error:", result.error);
      process.exit(1);
    }
  } catch (error: any) {
    console.error("\n❌ Test failed:");
    console.error("Error:", error.message);
    process.exit(1);
  }
}

testTextBee();

