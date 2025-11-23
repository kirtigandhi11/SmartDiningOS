import { prisma } from "../lib/prisma";
import bcrypt from "bcryptjs";

async function main() {
  console.log("🌱 Seeding database...");

  // Create admin user
  const adminEmail = "admin@smartdiningos.com";
  const adminPassword = "Admin@1234";

  // Check if admin user already exists
  const existingAdmin = await prisma.user.findUnique({
    where: { email: adminEmail },
  });

  if (existingAdmin) {
    console.log("✅ Admin user already exists");
    console.log(`   Email: ${adminEmail}`);
    console.log(`   Password: ${adminPassword}`);
    return;
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(adminPassword, 10);

  // Create admin user
  const adminUser = await prisma.user.create({
    data: {
      email: adminEmail,
      name: "Admin User",
      password: hashedPassword,
      role: "ADMIN",
      emailVerified: new Date(),
    },
  });

  // Create admin profile
  await prisma.admin.create({
    data: {
      userId: adminUser.id,
    },
  });

  console.log("✅ Admin user created successfully!");
  console.log(`   Email: ${adminEmail}`);
  console.log(`   Password: ${adminPassword}`);
  console.log(`   Role: ADMIN`);
  console.log("\n⚠️  Please change the password after first login!");

  // Create a test restaurant
  const restaurant = await prisma.restaurant.create({
    data: {
      name: "SmartDining Restaurant",
      address: "123 Main Street, City",
      phone: "+1234567890",
      email: "info@smartdining.com",
      settings: {
        currency: "USD",
        timezone: "America/New_York",
      },
    },
  });

  console.log("\n✅ Test restaurant created!");
  console.log(`   Name: ${restaurant.name}`);
  console.log(`   ID: ${restaurant.id}`);
}

main()
  .catch((e) => {
    console.error("❌ Error seeding database:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

