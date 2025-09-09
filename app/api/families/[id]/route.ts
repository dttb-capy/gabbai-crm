import { NextRequest, NextResponse } from "next/server";
import { db, families, members } from "@/lib/db";
import { eq } from "drizzle-orm";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const familyId = parseInt(id);
    
    const family = await db
      .select()
      .from(families)
      .where(eq(families.id, familyId))
      .limit(1);
    
    if (family.length === 0) {
      return NextResponse.json(
        { error: "Family not found" },
        { status: 404 }
      );
    }
    
    // Optionally include members
    const includeMembers = request.nextUrl.searchParams.get("includeMembers");
    if (includeMembers === "true") {
      const familyMembers = await db
        .select()
        .from(members)
        .where(eq(members.familyId, familyId));
      
      return NextResponse.json({
        ...family[0],
        members: familyMembers,
      });
    }
    
    return NextResponse.json(family[0]);
  } catch (error) {
    console.error("Error fetching family:", error);
    return NextResponse.json(
      { error: "Failed to fetch family" },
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
    const familyId = parseInt(id);
    const body = await request.json();
    
    // Auto-append "Family" if not already present
    let familyName = body.familyName.trim();
    if (!familyName.toLowerCase().includes('family')) {
      familyName = `${familyName} Family`;
    }
    
    const updatedFamily = await db
      .update(families)
      .set({
        familyName: familyName,
        addressLine1: body.addressLine1 || null,
        addressLine2: body.addressLine2 || null,
        city: body.city || null,
        state: body.state || null,
        zipCode: body.zipCode || null,
        homePhone: body.homePhone || null,
        email: body.email || null,
        status: body.status || "active",
        notes: body.notes || null,
        updatedAt: new Date(),
      })
      .where(eq(families.id, familyId))
      .returning();
    
    if (updatedFamily.length === 0) {
      return NextResponse.json(
        { error: "Family not found" },
        { status: 404 }
      );
    }
    
    return NextResponse.json(updatedFamily[0]);
  } catch (error) {
    console.error("Error updating family:", error);
    return NextResponse.json(
      { error: "Failed to update family" },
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
    const familyId = parseInt(id);
    
    // First check if family exists and has members
    const familyMembers = await db
      .select()
      .from(members)
      .where(eq(members.familyId, familyId));
    
    if (familyMembers.length > 0) {
      // Delete all members first (or you could return an error)
      await db.delete(members).where(eq(members.familyId, familyId));
    }
    
    // Delete the family
    const deletedFamily = await db
      .delete(families)
      .where(eq(families.id, familyId))
      .returning();
    
    if (deletedFamily.length === 0) {
      return NextResponse.json(
        { error: "Family not found" },
        { status: 404 }
      );
    }
    
    return NextResponse.json({
      message: "Family deleted successfully",
      deletedFamily: deletedFamily[0],
    });
  } catch (error) {
    console.error("Error deleting family:", error);
    return NextResponse.json(
      { error: "Failed to delete family" },
      { status: 500 }
    );
  }
}