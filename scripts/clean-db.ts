import { db, families, members } from "../lib/db";
import * as dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

async function cleanDatabase() {
  console.log("🧹 Starting database cleanup...");

  try {
    // Delete all members first (due to foreign key constraint)
    console.log("Deleting all members...");
    const deletedMembers = await db.delete(members);
    
    // Delete all families
    console.log("Deleting all families...");
    const deletedFamilies = await db.delete(families);
    
    console.log("✅ Database cleaned successfully!");
    console.log("All families and members have been removed.");
    console.log("\nTo add test data, run: npm run db:seed");
    
  } catch (error) {
    console.error("❌ Error cleaning database:", error);
    process.exit(1);
  }

  process.exit(0);
}

cleanDatabase();