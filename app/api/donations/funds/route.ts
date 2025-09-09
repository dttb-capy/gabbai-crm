import { NextRequest, NextResponse } from "next/server";
import { db, donationFunds } from "@/lib/db";
import { eq, desc, asc } from "drizzle-orm";
import { createDonationFundSchema } from "@/lib/validations/donation";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const activeOnly = searchParams.get("active") === "true";

    let query = db.select().from(donationFunds);
    
    if (activeOnly) {
      query = query.where(eq(donationFunds.isActive, true));
    }
    
    const funds = await query.orderBy(asc(donationFunds.fundName));

    return NextResponse.json(funds);
  } catch (error) {
    console.error("Error fetching donation funds:", error);
    return NextResponse.json(
      { error: "Failed to fetch donation funds" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate input
    const validationResult = createDonationFundSchema.safeParse(body);
    
    if (!validationResult.success) {
      return NextResponse.json(
        {
          error: "Validation failed",
          details: validationResult.error.flatten(),
        },
        { status: 400 }
      );
    }
    
    const data = validationResult.data;
    
    // Check if fund name already exists
    const [existing] = await db
      .select()
      .from(donationFunds)
      .where(eq(donationFunds.fundName, data.fundName))
      .limit(1);
    
    if (existing) {
      return NextResponse.json(
        { error: "A fund with this name already exists" },
        { status: 409 }
      );
    }
    
    // Create fund
    const [newFund] = await db
      .insert(donationFunds)
      .values({
        ...data,
        createdAt: new Date(),
      })
      .returning();
    
    return NextResponse.json(newFund, { status: 201 });
  } catch (error) {
    console.error("Error creating donation fund:", error);
    return NextResponse.json(
      { error: "Failed to create donation fund" },
      { status: 500 }
    );
  }
}