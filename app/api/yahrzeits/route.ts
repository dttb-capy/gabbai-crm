import { NextRequest, NextResponse } from "next/server";
import { db, yahrzeits, families, members } from "@/lib/db";
import { eq, sql, desc, asc } from "drizzle-orm";
import { createYahrzeitSchema } from "@/lib/validations/yahrzeit";
import { gregorianToHebrew, calculateNextYahrzeit } from "@/lib/hebrew-calendar";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const familyId = searchParams.get("familyId");
    const upcoming = searchParams.get("upcoming");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const offset = (page - 1) * limit;

    // Build where clause
    let whereClause = undefined;
    if (familyId) {
      whereClause = eq(yahrzeits.familyId, parseInt(familyId));
    }

    // Get total count
    const countQuery = whereClause
      ? db.select({ count: sql<number>`count(*)` }).from(yahrzeits).where(whereClause)
      : db.select({ count: sql<number>`count(*)` }).from(yahrzeits);

    const countResult = await countQuery;
    const totalCount = Number(countResult[0].count);

    // Build query with joins
    let query = db
      .select({
        id: yahrzeits.id,
        familyId: yahrzeits.familyId,
        memberId: yahrzeits.memberId,
        deceasedName: yahrzeits.deceasedName,
        deceasedHebrewName: yahrzeits.deceasedHebrewName,
        deathDateEnglish: yahrzeits.deathDateEnglish,
        deathDateHebrew: yahrzeits.deathDateHebrew,
        nextObservance: yahrzeits.nextObservance,
        relationship: yahrzeits.relationship,
        plaqueLocation: yahrzeits.plaqueLocation,
        notes: yahrzeits.notes,
        notificationEnabled: yahrzeits.notificationEnabled,
        createdAt: yahrzeits.createdAt,
        updatedAt: yahrzeits.updatedAt,
        family: {
          id: families.id,
          familyName: families.familyName,
        },
        member: {
          id: members.id,
          firstName: members.firstName,
          lastName: members.lastName,
        },
      })
      .from(yahrzeits)
      .leftJoin(families, eq(yahrzeits.familyId, families.id))
      .leftJoin(members, eq(yahrzeits.memberId, members.id))
      .limit(limit)
      .offset(offset);

    // Apply where clause if exists
    if (whereClause) {
      query = query.where(whereClause);
    }

    // Sort by next observance if showing upcoming
    if (upcoming === "true") {
      query = query.orderBy(asc(yahrzeits.nextObservance));
    } else {
      query = query.orderBy(desc(yahrzeits.createdAt));
    }

    const result = await query;

    // Filter for upcoming yahrzeits if requested
    let filteredResult = result;
    if (upcoming === "true") {
      const daysAhead = parseInt(searchParams.get("days") || "30");
      const today = new Date();
      const futureDate = new Date();
      futureDate.setDate(today.getDate() + daysAhead);

      filteredResult = result.filter((y) => {
        const observance = new Date(y.nextObservance);
        return observance >= today && observance <= futureDate;
      });
    }

    return NextResponse.json({
      data: filteredResult,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages: Math.ceil(totalCount / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching yahrzeits:", error);
    return NextResponse.json(
      { error: "Failed to fetch yahrzeits" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate input with Zod
    const validationResult = createYahrzeitSchema.safeParse(body);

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

    // Verify family exists
    const family = await db
      .select()
      .from(families)
      .where(eq(families.id, data.familyId))
      .limit(1);

    if (family.length === 0) {
      return NextResponse.json({ error: "Family not found" }, { status: 404 });
    }

    // Convert death date to Hebrew and calculate next observance
    const deathDate = new Date(data.deathDateEnglish);
    const { displayString: hebrewDate } = gregorianToHebrew(deathDate);
    const { nextDate } = calculateNextYahrzeit(deathDate);

    // Create the yahrzeit
    const newYahrzeit = await db
      .insert(yahrzeits)
      .values({
        ...data,
        deathDateHebrew: hebrewDate,
        nextObservance: nextDate.toISOString().split('T')[0],
      })
      .returning();

    return NextResponse.json(newYahrzeit[0], { status: 201 });
  } catch (error) {
    console.error("Error creating yahrzeit:", error);
    return NextResponse.json(
      { error: "Failed to create yahrzeit" },
      { status: 500 }
    );
  }
}