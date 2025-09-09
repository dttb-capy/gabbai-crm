import { NextRequest, NextResponse } from "next/server";
import { db, members } from "@/lib/db";
import { eq } from "drizzle-orm";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const memberId = parseInt(id);
    
    const member = await db
      .select()
      .from(members)
      .where(eq(members.id, memberId))
      .limit(1);
    
    if (member.length === 0) {
      return NextResponse.json(
        { error: "Member not found" },
        { status: 404 }
      );
    }
    
    return NextResponse.json(member[0]);
  } catch (error) {
    console.error("Error fetching member:", error);
    return NextResponse.json(
      { error: "Failed to fetch member" },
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
    const memberId = parseInt(id);
    const body = await request.json();
    
    const updatedMember = await db
      .update(members)
      .set({
        firstName: body.firstName,
        lastName: body.lastName,
        hebrewFirstName: body.hebrewFirstName || null,
        hebrewLastName: body.hebrewLastName || null,
        birthDate: body.birthDate || null,
        email: body.email || null,
        mobilePhone: body.mobilePhone || null,
        gender: body.gender || null,
        memberType: body.memberType || "adult",
        relationshipToHead: body.relationshipToHead || null,
        isDeceased: body.isDeceased || false,
        notes: body.notes || null,
        updatedAt: new Date(),
      })
      .where(eq(members.id, memberId))
      .returning();
    
    if (updatedMember.length === 0) {
      return NextResponse.json(
        { error: "Member not found" },
        { status: 404 }
      );
    }
    
    return NextResponse.json(updatedMember[0]);
  } catch (error) {
    console.error("Error updating member:", error);
    return NextResponse.json(
      { error: "Failed to update member" },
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
    const memberId = parseInt(id);
    
    const deletedMember = await db
      .delete(members)
      .where(eq(members.id, memberId))
      .returning();
    
    if (deletedMember.length === 0) {
      return NextResponse.json(
        { error: "Member not found" },
        { status: 404 }
      );
    }
    
    return NextResponse.json({
      message: "Member deleted successfully",
      deletedMember: deletedMember[0],
    });
  } catch (error) {
    console.error("Error deleting member:", error);
    return NextResponse.json(
      { error: "Failed to delete member" },
      { status: 500 }
    );
  }
}