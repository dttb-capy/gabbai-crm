import "dotenv/config"
import { config } from "dotenv"
import path from "path"

// Load environment variables from .env.local
config({ path: path.resolve(process.cwd(), ".env.local") })

import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { users } from "../lib/db/schema"
import { hashPassword, generateId } from "../lib/utils/auth"
import { eq } from "drizzle-orm"

// Create database connection directly
const connectionString = process.env.DATABASE_URL!;
const queryClient = postgres(connectionString);
const db = drizzle(queryClient);

async function seedAdmin() {
  console.log("🌱 Creating admin user...")
  console.log("📡 Database URL:", process.env.DATABASE_URL?.substring(0, 30) + "...")

  const adminEmail = "admin@gabbai.app"
  const adminPassword = "admin123" // Change this in production!

  try {
    // Check if admin already exists
    const existingAdmin = await db
      .select()
      .from(users)
      .where(eq(users.email, adminEmail))
      .limit(1)

    if (existingAdmin.length > 0) {
      console.log("✅ Admin user already exists")
      return
    }

    // Create admin user
    const hashedPassword = await hashPassword(adminPassword)
    const adminId = generateId()

    await db.insert(users).values({
      id: adminId,
      email: adminEmail,
      name: "System Administrator",
      password: hashedPassword,
      role: "admin",
      emailVerified: new Date(),
    })

    console.log("✅ Admin user created successfully!")
    console.log("📧 Email:", adminEmail)
    console.log("🔑 Password:", adminPassword)
    console.log("⚠️  Please change the password after first login!")
  } catch (error) {
    console.error("❌ Error creating admin user:", error)
    process.exit(1)
  }

  process.exit(0)
}

seedAdmin()