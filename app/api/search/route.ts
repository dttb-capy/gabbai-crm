import { NextRequest, NextResponse } from "next/server";
import { db, families, members } from "@/lib/db";
import { like, or, sql, eq } from "drizzle-orm";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const query = searchParams.get("q");
    
    if (!query || query.length < 2) {
      return NextResponse.json({
        families: [],
        members: [],
        message: "Please enter at least 2 characters to search"
      });
    }

    const searchTerm = `%${query.toLowerCase()}%`;
    
    // Search families
    const familiesResults = await db
      .select()
      .from(families)
      .where(
        or(
          sql`LOWER(${families.familyName}) LIKE ${searchTerm}`,
          sql`LOWER(${families.email}) LIKE ${searchTerm}`,
          sql`${families.homePhone} LIKE ${searchTerm}`,
          sql`LOWER(${families.city}) LIKE ${searchTerm}`
        )
      )
      .limit(10);
    
    // Search members
    const membersResults = await db
      .select({
        member: members,
        familyName: families.familyName,
        familyId: families.id,
      })
      .from(members)
      .leftJoin(families, eq(members.familyId, families.id))
      .where(
        or(
          sql`LOWER(${members.firstName}) LIKE ${searchTerm}`,
          sql`LOWER(${members.lastName}) LIKE ${searchTerm}`,
          sql`LOWER(${members.email}) LIKE ${searchTerm}`,
          sql`${members.mobilePhone} LIKE ${searchTerm}`,
          sql`LOWER(${members.hebrewFirstName}) LIKE ${searchTerm}`,
          sql`LOWER(${members.hebrewLastName}) LIKE ${searchTerm}`
        )
      )
      .limit(10);

    return NextResponse.json({
      families: familiesResults,
      members: membersResults,
      totalResults: familiesResults.length + membersResults.length,
    });
  } catch (error) {
    console.error("Error searching:", error);
    return NextResponse.json(
      { error: "Failed to perform search" },
      { status: 500 }
    );
  }
}