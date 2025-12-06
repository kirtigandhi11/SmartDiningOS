/**
 * Database Connection Test Script
 * Tests the Prisma database connection and performs basic queries
 */

import { prisma } from "../../lib/prisma";
import dotenv from "dotenv";

// Load environment variables
dotenv.config({ path: ".env" });

async function testDatabaseConnection() {
  console.log("🔍 Testing database connection...\n");

  // Check if DATABASE_URL is set
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    console.error("❌ DATABASE_URL environment variable is not set!");
    console.error("   Please check your .env file.");
    process.exit(1);
  }

  // Mask sensitive information in the URL for display
  const maskedUrl = databaseUrl.replace(
    /:\/\/[^:]+:[^@]+@/,
    "://***:***@"
  );
  console.log(`📊 Database URL: ${maskedUrl}\n`);

  try {
    // Test 1: Basic connection test
    console.log("1️⃣ Testing basic connection...");
    await prisma.$connect();
    console.log("   ✅ Connected successfully!\n");

    // Test 2: Get database info
    console.log("2️⃣ Fetching database information...");
    const dbInfo = await prisma.$queryRaw<Array<{ version: string }>>`
      SELECT version();
    `;
    console.log(`   ✅ Database Version: ${dbInfo[0]?.version || "Unknown"}\n`);

    // Test 3: Count users
    console.log("3️⃣ Testing query execution...");
    const userCount = await prisma.user.count();
    console.log(`   ✅ Total Users: ${userCount}\n`);

    // Test 4: Get table names (PostgreSQL specific)
    console.log("4️⃣ Checking database tables...");
    const tables = await prisma.$queryRaw<Array<{ tablename: string }>>`
      SELECT tablename 
      FROM pg_tables 
      WHERE schemaname = 'public'
      ORDER BY tablename;
    `;
    console.log(`   ✅ Found ${tables.length} tables:`);
    tables.forEach((table, index) => {
      console.log(`      ${index + 1}. ${table.tablename}`);
    });
    console.log();

    // Test 5: Test a simple transaction
    console.log("5️⃣ Testing transaction capability...");
    await prisma.$transaction(async (tx) => {
      const count = await tx.user.count();
      return count;
    });
    console.log("   ✅ Transactions working correctly!\n");

    // Test 6: Check connection health
    console.log("6️⃣ Checking connection health...");
    const healthCheck = await prisma.$queryRaw<Array<{ now: Date }>>`
      SELECT NOW() as now;
    `;
    console.log(`   ✅ Server Time: ${healthCheck[0]?.now || "Unknown"}\n`);

    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("✅ All database tests passed successfully!");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

    // Disconnect
    await prisma.$disconnect();
    console.log("🔌 Disconnected from database.");
  } catch (error: any) {
    console.error("\n❌ Database connection test failed!\n");
    console.error("Error Details:");
    console.error(`   Message: ${error.message}`);
    console.error(`   Code: ${error.code || "N/A"}`);
    
    if (error.meta) {
      console.error(`   Meta: ${JSON.stringify(error.meta, null, 2)}`);
    }

    console.error("\n💡 Troubleshooting tips:");
    console.error("   1. Check if PostgreSQL is running");
    console.error("   2. Verify DATABASE_URL in .env file");
    console.error("   3. Ensure database exists");
    console.error("   4. Check network connectivity");
    console.error("   5. Verify user permissions\n");

    await prisma.$disconnect().catch(() => {});
    process.exit(1);
  }
}

// Run the test
testDatabaseConnection();

