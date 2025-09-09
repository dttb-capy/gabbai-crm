import { NextRequest, NextResponse } from "next/server";
import { db, donations, families, members } from "@/lib/db";
import { eq, and } from "drizzle-orm";
import { updateDonationSchema } from "@/lib/validations/donation";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const donationId = parseInt(id);

    const [donation] = await db
      .select({
        donation: donations,
        family: families,
        member: members,
      })
      .from(donations)
      .leftJoin(families, eq(donations.familyId, families.id))
      .leftJoin(members, eq(donations.memberId, members.id))
      .where(eq(donations.id, donationId))
      .limit(1);

    if (!donation) {
      return NextResponse.json({ error: "Donation not found" }, { status: 404 });
    }

    return NextResponse.json(donation);
  } catch (error) {
    console.error("Error fetching donation:", error);
    return NextResponse.json(
      { error: "Failed to fetch donation" },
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
    const donationId = parseInt(id);
    const body = await request.json();

    // Validate input
    const validationResult = updateDonationSchema.safeParse(body);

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

    // Check if donation exists
    const [existing] = await db
      .select()
      .from(donations)
      .where(eq(donations.id, donationId))
      .limit(1);

    if (!existing) {
      return NextResponse.json({ error: "Donation not found" }, { status: 404 });
    }

    // Verify family exists if being updated
    if (data.familyId) {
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
    }

    // Verify member exists if being updated
    if (data.memberId !== undefined) {
      if (data.memberId) {
        const familyId = data.familyId || existing.familyId;
        const [member] = await db
          .select()
          .from(members)
          .where(
            and(
              eq(members.id, data.memberId),
              eq(members.familyId, familyId)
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
    }

    const [updated] = await db
      .update(donations)
      .set({
        ...data,
        updatedAt: new Date(),
      })
      .where(eq(donations.id, donationId))
      .returning();

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Error updating donation:", error);
    return NextResponse.json(
      { error: "Failed to update donation" },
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
    const donationId = parseInt(id);

    // Check if donation exists
    const [existing] = await db
      .select()
      .from(donations)
      .where(eq(donations.id, donationId))
      .limit(1);

    if (!existing) {
      return NextResponse.json({ error: "Donation not found" }, { status: 404 });
    }

    await db.delete(donations).where(eq(donations.id, donationId));

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error("Error deleting donation:", error);
    return NextResponse.json(
      { error: "Failed to delete donation" },
      { status: 500 }
    );
  }
}