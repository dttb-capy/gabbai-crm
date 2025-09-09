import { NextRequest, NextResponse } from "next/server";
import { db, families } from "@/lib/db";
import { eq, sql } from "drizzle-orm";
import { createFamilySchema } from "@/lib/validations/family";
import { z } from "zod";

export async function GET(request: NextRequest) {
  try {
    // Get query parameters for pagination
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const offset = (page - 1) * limit;

    // Get total count
    const countResult = await db.select({ count: sql<number>`count(*)` }).from(families);
    const totalCount = Number(countResult[0].count);

    // Get paginated families with member count
    const allFamilies = await db
      .select()
      .from(families)
      .limit(limit)
      .offset(offset)
      .orderBy(families.familyName);

    return NextResponse.json({
      data: allFamilies,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages: Math.ceil(totalCount / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching families:", error);
    return NextResponse.json(
      { error: "Failed to fetch families" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate input with Zod
    const validationResult = createFamilySchema.safeParse(body);
    
    if (!validationResult.success) {
      return NextResponse.json(
        { 
          error: "Validation failed", 
          details: validationResult.error.flatten() 
        },
        { status: 400 }
      );
    }
    
    const data = validationResult.data;
    
    // Auto-append "Family" if not already present
    let familyName = data.familyName.trim();
    if (!familyName.toLowerCase().includes('family')) {
      familyName = `${familyName} Family`;
    }
    
    // Check for duplicate family name in same city
    if (data.city) {
      const existing = await db
        .select()
        .from(families)
        .where(
          sql`LOWER(${families.familyName}) = LOWER(${familyName}) 
          AND LOWER(${families.city}) = LOWER(${data.city})`
        )
        .limit(1);
      
      if (existing.length > 0) {
        return NextResponse.json(
          { error: "A family with this name already exists in this city" },
          { status: 400 }
        );
      }
    }
    
    const newFamily = await db.insert(families).values({
      ...data,
      familyName: familyName,
    }).returning();

    return NextResponse.json(newFamily[0], { status: 201 });
  } catch (error) {
    console.error("Error creating family:", error);
    return NextResponse.json(
      { error: "Failed to create family" },
      { status: 500 }
    );
  }
}