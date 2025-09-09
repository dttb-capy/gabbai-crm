import "dotenv/config"
import { config } from "dotenv"
import path from "path"
import postgres from "postgres"

// Load environment variables from .env.local
config({ path: path.resolve(process.cwd(), ".env.local") })

async function testConnection() {
  const connectionString = process.env.DATABASE_URL!
  console.log("Testing connection with URL:", connectionString.substring(0, 40) + "...")
  
  try {
    // Create a test connection
    const sql = postgres(connectionString, { max: 1 })
    
    // Try a simple query
    const result = await sql`SELECT current_database(), current_user`
    console.log("✅ Connection successful!")
    console.log("Database:", result[0].current_database)
    console.log("User:", result[0].current_user)
    
    // Close connection
    await sql.end()
  } catch (error) {
    console.error("❌ Connection failed:", error)
  }
  
  process.exit(0)
}

testConnection()