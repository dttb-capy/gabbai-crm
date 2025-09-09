import { NextRequest, NextResponse } from "next/server";
import { db, members, families } from "@/lib/db";
import { eq, sql } from "drizzle-orm";
import { createMemberSchema } from "@/lib/validations/member";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const familyId = searchParams.get("familyId");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const offset = (page - 1) * limit;
    
    // Build where clause
    const whereClause = familyId ? eq(members.familyId, parseInt(familyId)) : undefined;
    
    // Get total count
    const countQuery = whereClause 
      ? db.select({ count: sql<number>`count(*)` }).from(members).where(whereClause)
      : db.select({ count: sql<number>`count(*)` }).from(members);
    
    const countResult = await countQuery;
    const totalCount = Number(countResult[0].count);
    
    // Get paginated members
    let query = db
      .select({
        id: members.id,
        familyId: members.familyId,
        firstName: members.firstName,
        lastName: members.lastName,
        hebrewFirstName: members.hebrewFirstName,
        hebrewLastName: members.hebrewLastName,
        birthDate: members.birthDate,
        email: members.email,
        mobilePhone: members.mobilePhone,
        gender: members.gender,
        memberType: members.memberType,
        relationshipToHead: members.relationshipToHead,
        isDeceased: members.isDeceased,
        notes: members.notes,
        createdAt: members.createdAt,
        updatedAt: members.updatedAt,
        family: {
          id: families.id,
          familyName: families.familyName,
        }
      })
      .from(members)
      .leftJoin(families, eq(members.familyId, families.id))
      .limit(limit)
      .offset(offset)
      .orderBy(members.lastName, members.firstName);
    
    if (whereClause) {
      query = query.where(whereClause);
    }
    
    const result = await query;
    
    return NextResponse.json({
      data: result,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages: Math.ceil(totalCount / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching members:", error);
    return NextResponse.json(
      { error: "Failed to fetch members" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate input with Zod
    const validationResult = createMemberSchema.safeParse(body);
    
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
    
    // Verify family exists
    const family = await db
      .select()
      .from(families)
      .where(eq(families.id, data.familyId))
      .limit(1);
    
    if (family.length === 0) {
      return NextResponse.json(
        { error: "Family not found" },
        { status: 404 }
      );
    }
    
    // Check for duplicate member (same name in same family)
    const existing = await db
      .select()
      .from(members)
      .where(
        sql`${members.familyId} = ${data.familyId} 
        AND LOWER(${members.firstName}) = LOWER(${data.firstName}) 
        AND LOWER(${members.lastName}) = LOWER(${data.lastName})`
      )
      .limit(1);
    
    if (existing.length > 0) {
      return NextResponse.json(
        { error: "A member with this name already exists in this family" },
        { status: 400 }
      );
    }
    
    // Auto-detect if child based on birth date
    if (data.birthDate) {
      const birthYear = new Date(data.birthDate).getFullYear();
      const currentYear = new Date().getFullYear();
      const age = currentYear - birthYear;
      if (age < 18 && data.memberType === "adult") {
        data.memberType = "child";
      }
    }
    
    const newMember = await db.insert(members).values(data).returning();

    return NextResponse.json(newMember[0], { status: 201 });
  } catch (error) {
    console.error("Error creating member:", error);
    return NextResponse.json(
      { error: "Failed to create member" },
      { status: 500 }
    );
  }
}