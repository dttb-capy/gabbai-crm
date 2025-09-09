import { NextRequest, NextResponse } from "next/server";
import { db, yahrzeits } from "@/lib/db";
import { eq } from "drizzle-orm";
import { updateYahrzeitSchema, yahrzeitIdSchema } from "@/lib/validations/yahrzeit";
import { gregorianToHebrew, calculateNextYahrzeit } from "@/lib/hebrew-calendar";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const yahrzeitId = parseInt(id);

    const yahrzeit = await db
      .select()
      .from(yahrzeits)
      .where(eq(yahrzeits.id, yahrzeitId))
      .limit(1);

    if (yahrzeit.length === 0) {
      return NextResponse.json({ error: "Yahrzeit not found" }, { status: 404 });
    }

    return NextResponse.json(yahrzeit[0]);
  } catch (error) {
    console.error("Error fetching yahrzeit:", error);
    return NextResponse.json(
      { error: "Failed to fetch yahrzeit" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const yahrzeitId = parseInt(id);
    const body = await request.json();

    // Validate input
    const validationResult = updateYahrzeitSchema.safeParse(body);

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

    // Check if yahrzeit exists
    const existing = await db
      .select()
      .from(yahrzeits)
      .where(eq(yahrzeits.id, yahrzeitId))
      .limit(1);

    if (existing.length === 0) {
      return NextResponse.json({ error: "Yahrzeit not found" }, { status: 404 });
    }

    // If death date is being updated, recalculate Hebrew date and next observance
    let updates = { ...data };
    if (data.deathDateEnglish) {
      const deathDate = new Date(data.deathDateEnglish);
      const { displayString: hebrewDate } = gregorianToHebrew(deathDate);
      const { nextDate } = calculateNextYahrzeit(deathDate);
      
      updates = {
        ...updates,
        deathDateHebrew: hebrewDate,
        nextObservance: nextDate.toISOString().split('T')[0],
      };
    }

    const updated = await db
      .update(yahrzeits)
      .set({
        ...updates,
        updatedAt: new Date(),
      })
      .where(eq(yahrzeits.id, yahrzeitId))
      .returning();

    return NextResponse.json(updated[0]);
  } catch (error) {
    console.error("Error updating yahrzeit:", error);
    return NextResponse.json(
      { error: "Failed to update yahrzeit" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const yahrzeitId = parseInt(id);

    // Check if yahrzeit exists
    const existing = await db
      .select()
      .from(yahrzeits)
      .where(eq(yahrzeits.id, yahrzeitId))
      .limit(1);

    if (existing.length === 0) {
      return NextResponse.json({ error: "Yahrzeit not found" }, { status: 404 });
    }

    await db.delete(yahrzeits).where(eq(yahrzeits.id, yahrzeitId));

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error("Error deleting yahrzeit:", error);
    return NextResponse.json(
      { error: "Failed to delete yahrzeit" },
      { status: 500 }
    );
  }
}