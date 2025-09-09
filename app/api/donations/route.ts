import { NextRequest, NextResponse } from "next/server";
import { db, donations, families, members } from "@/lib/db";
import { and, eq, gte, lte, like, desc, asc, sql } from "drizzle-orm";
import { createDonationSchema, donationQuerySchema } from "@/lib/validations/donation";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const query = Object.fromEntries(searchParams.entries());
    
    // Validate query parameters
    const validatedQuery = donationQuerySchema.parse(query);
    
    // Build where conditions
    const conditions = [];
    
    if (validatedQuery.familyId) {
      conditions.push(eq(donations.familyId, parseInt(validatedQuery.familyId)));
    }
    
    if (validatedQuery.memberId) {
      conditions.push(eq(donations.memberId, parseInt(validatedQuery.memberId)));
    }
    
    if (validatedQuery.fundName) {
      conditions.push(eq(donations.fundName, validatedQuery.fundName));
    }
    
    if (validatedQuery.startDate) {
      conditions.push(gte(donations.donationDate, validatedQuery.startDate));
    }
    
    if (validatedQuery.endDate) {
      conditions.push(lte(donations.donationDate, validatedQuery.endDate));
    }
    
    if (validatedQuery.paymentMethod) {
      conditions.push(eq(donations.paymentMethod, validatedQuery.paymentMethod));
    }
    
    if (validatedQuery.tributeType) {
      conditions.push(eq(donations.tributeType, validatedQuery.tributeType));
    }
    
    if (validatedQuery.acknowledged) {
      conditions.push(eq(donations.acknowledged, validatedQuery.acknowledged === "true"));
    }
    
    if (validatedQuery.receiptSent) {
      conditions.push(eq(donations.receiptSent, validatedQuery.receiptSent === "true"));
    }
    
    const page = parseInt(validatedQuery.page);
    const limit = parseInt(validatedQuery.limit);
    const offset = (page - 1) * limit;
    
    // Get total count for pagination
    const [countResult] = await db
      .select({ count: sql<number>`count(*)` })
      .from(donations)
      .where(conditions.length > 0 ? and(...conditions) : undefined);
    
    // Get donations with family and member info
    const donationsList = await db
      .select({
        donation: donations,
        family: families,
        member: members,
      })
      .from(donations)
      .leftJoin(families, eq(donations.familyId, families.id))
      .leftJoin(members, eq(donations.memberId, members.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(donations.donationDate), desc(donations.createdAt))
      .limit(limit)
      .offset(offset);
    
    return NextResponse.json({
      donations: donationsList,
      pagination: {
        page,
        limit,
        total: Number(countResult.count),
        totalPages: Math.ceil(Number(countResult.count) / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching donations:", error);
    return NextResponse.json(
      { error: "Failed to fetch donations" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate input
    const validationResult = createDonationSchema.safeParse(body);
    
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
    const [family] = await db
      .select()
      .from(families)
      .where(eq(families.id, data.familyId))
      .limit(1);
    
    if (!family) {
      return NextResponse.json(
        { error: "Family not found" },
        { status: 404 }
      );
    }
    
    // Verify member exists if specified
    if (data.memberId) {
      const [member] = await db
        .select()
        .from(members)
        .where(
          and(
            eq(members.id, data.memberId),
            eq(members.familyId, data.familyId)
          )
        )
        .limit(1);
      
      if (!member) {
        return NextResponse.json(
          { error: "Member not found or does not belong to specified family" },
          { status: 404 }
        );
      }
    }
    
    // Create donation
    const [newDonation] = await db
      .insert(donations)
      .values({
        ...data,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returning();
    
    return NextResponse.json(newDonation, { status: 201 });
  } catch (error) {
    console.error("Error creating donation:", error);
    return NextResponse.json(
      { error: "Failed to create donation" },
      { status: 500 }
    );
  }
}