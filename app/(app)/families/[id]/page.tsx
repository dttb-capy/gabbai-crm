import { notFound } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { db, families, members } from "@/lib/db";
import { eq } from "drizzle-orm";

export default async function FamilyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const familyId = parseInt(id);
  
  const family = await db.select().from(families).where(eq(families.id, familyId)).limit(1);
  
  if (family.length === 0) {
    notFound();
  }

  const familyMembers = await db.select().from(members).where(eq(members.familyId, familyId));

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">{family[0].familyName}</h1>
        <div className="flex gap-2">
          <Button asChild variant="outline">
            <Link href={`/families/${familyId}/edit`}>Edit Family</Link>
          </Button>
          <Button asChild>
            <Link href={`/families/${familyId}/members/new`}>Add Member</Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Family Information</CardTitle>
            <CardDescription>Contact and address details</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <div>
              <span className="font-semibold">Status:</span>{" "}
              <span className="capitalize">{family[0].status}</span>
            </div>
            {family[0].addressLine1 && (
              <div>
                <span className="font-semibold">Address:</span>
                <div className="ml-4">
                  {family[0].addressLine1}<br />
                  {family[0].addressLine2 && <>{family[0].addressLine2}<br /></>}
                  {family[0].city && `${family[0].city}, `}
                  {family[0].state && `${family[0].state} `}
                  {family[0].zipCode}
                </div>
              </div>
            )}
            {family[0].homePhone && (
              <div>
                <span className="font-semibold">Phone:</span> {family[0].homePhone}
              </div>
            )}
            {family[0].email && (
              <div>
                <span className="font-semibold">Email:</span> {family[0].email}
              </div>
            )}
            {family[0].notes && (
              <div>
                <span className="font-semibold">Notes:</span>
                <div className="ml-4">{family[0].notes}</div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Family Members</CardTitle>
            <CardDescription>{familyMembers.length} member(s)</CardDescription>
          </CardHeader>
          <CardContent>
            {familyMembers.length === 0 ? (
              <p className="text-muted-foreground">No members added yet.</p>
            ) : (
              <div className="space-y-3">
                {familyMembers.map((member) => (
                  <div key={member.id} className="border-b pb-2 last:border-0 flex justify-between items-start">
                    <div>
                      <div className="font-medium">
                        {member.firstName} {member.lastName}
                      </div>
                      {member.hebrewFirstName && (
                        <div className="text-sm text-muted-foreground">
                          Hebrew: {member.hebrewFirstName} {member.hebrewLastName}
                        </div>
                      )}
                      {member.relationshipToHead && (
                        <div className="text-sm text-muted-foreground">
                          {member.relationshipToHead}
                        </div>
                      )}
                      {member.birthDate && (
                        <div className="text-sm text-muted-foreground">
                          Birthday: {new Date(member.birthDate).toLocaleDateString()}
                        </div>
                      )}
                    </div>
                    <Button asChild variant="ghost" size="sm">
                      <Link href={`/families/${familyId}/members/${member.id}/edit`}>Edit</Link>
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}