import { prisma } from "../../lib/prisma";
import bcrypt from "bcryptjs";

async function testAuth() {
  const email = "admin@smartdiningos.com";
  const password = "Admin@1234";

  console.log("🔍 Testing authentication...");
  console.log(`Email: ${email}`);
  console.log(`Password: ${password}\n`);

  // Check if user exists
  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) {
    console.log("❌ User not found in database!");
    console.log("Run: npm run seed");
    return;
  }

  console.log("✅ User found:");
  console.log(`   ID: ${user.id}`);
  console.log(`   Name: ${user.name}`);
  console.log(`   Role: ${user.role}`);
  console.log(`   Has Password: ${!!user.password}\n`);

  if (!user.password) {
    console.log("❌ User has no password set!");
    return;
  }

  // Test password
  const isValid = await bcrypt.compare(password, user.password);
  
  if (isValid) {
    console.log("✅ Password is valid!");
    console.log("✅ Authentication should work!");
  } else {
    console.log("❌ Password is invalid!");
    console.log("The password hash doesn't match.");
    console.log("Run: npm run seed (to recreate user)");
  }

  await prisma.$disconnect();
}

testAuth().catch(console.error);

