import { NextRequest, NextResponse } from "next/server";
import { db, donationFunds } from "@/lib/db";
import { eq } from "drizzle-orm";
import { updateDonationFundSchema } from "@/lib/validations/donation";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const fundId = parseInt(id);

    const [fund] = await db
      .select()
      .from(donationFunds)
      .where(eq(donationFunds.id, fundId))
      .limit(1);

    if (!fund) {
      return NextResponse.json({ error: "Fund not found" }, { status: 404 });
    }

    return NextResponse.json(fund);
  } catch (error) {
    console.error("Error fetching fund:", error);
    return NextResponse.json(
      { error: "Failed to fetch fund" },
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
    const fundId = parseInt(id);
    const body = await request.json();

    // Validate input
    const validationResult = updateDonationFundSchema.safeParse(body);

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

    // Check if fund exists
    const [existing] = await db
      .select()
      .from(donationFunds)
      .where(eq(donationFunds.id, fundId))
      .limit(1);

    if (!existing) {
      return NextResponse.json({ error: "Fund not found" }, { status: 404 });
    }

    // Check if new name conflicts with another fund
    if (data.fundName && data.fundName !== existing.fundName) {
      const [duplicate] = await db
        .select()
        .from(donationFunds)
        .where(eq(donationFunds.fundName, data.fundName))
        .limit(1);

      if (duplicate) {
        return NextResponse.json(
          { error: "A fund with this name already exists" },
          { status: 409 }
        );
      }
    }

    const [updated] = await db
      .update(donationFunds)
      .set(data)
      .where(eq(donationFunds.id, fundId))
      .returning();

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Error updating fund:", error);
    return NextResponse.json(
      { error: "Failed to update fund" },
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
    const fundId = parseInt(id);

    // Check if fund exists
    const [existing] = await db
      .select()
      .from(donationFunds)
      .where(eq(donationFunds.id, fundId))
      .limit(1);

    if (!existing) {
      return NextResponse.json({ error: "Fund not found" }, { status: 404 });
    }

    await db.delete(donationFunds).where(eq(donationFunds.id, fundId));

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error("Error deleting fund:", error);
    return NextResponse.json(
      { error: "Failed to delete fund" },
      { status: 500 }
    );
  }
}