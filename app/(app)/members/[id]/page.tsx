import { notFound } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { db, members, families } from "@/lib/db";
import { eq } from "drizzle-orm";

export default async function MemberProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const memberId = parseInt(id);
  
  const member = await db.select().from(members).where(eq(members.id, memberId)).limit(1);
  
  if (member.length === 0) {
    notFound();
  }

  const family = await db.select().from(families).where(eq(families.id, member[0].familyId)).limit(1);

  const calculateAge = (birthDate: string | null) => {
    if (!birthDate) return null;
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  };

  const age = calculateAge(member[0].birthDate);

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold">
            {member[0].firstName} {member[0].lastName}
          </h1>
          {member[0].hebrewFirstName && (
            <p className="text-xl text-muted-foreground mt-2" dir="rtl">
              {member[0].hebrewFirstName} {member[0].hebrewLastName}
            </p>
          )}
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline">
            <Link href={`/families/${member[0].familyId}/members/${memberId}/edit`}>
              Edit Member
            </Link>
          </Button>
          <Button asChild>
            <Link href={`/families/${member[0].familyId}`}>View Family</Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Personal Information</CardTitle>
            <CardDescription>Member details and status</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex gap-2 items-center">
              <Badge variant={member[0].isDeceased ? "secondary" : "default"}>
                {member[0].isDeceased ? "Deceased" : "Active"}
              </Badge>
              <Badge variant="outline">
                {member[0].memberType === "child" ? "Child" : "Adult"}
              </Badge>
              {member[0].gender && (
                <Badge variant="outline" className="capitalize">
                  {member[0].gender}
                </Badge>
              )}
            </div>
            
            {member[0].birthDate && (
              <div>
                <span className="font-semibold">Birthday:</span>{" "}
                {new Date(member[0].birthDate).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
                {age !== null && (
                  <span className="text-muted-foreground"> ({age} years old)</span>
                )}
              </div>
            )}

            {member[0].relationshipToHead && (
              <div>
                <span className="font-semibold">Role in Family:</span>{" "}
                <span className="capitalize">{member[0].relationshipToHead}</span>
              </div>
            )}

            {member[0].notes && (
              <div>
                <span className="font-semibold">Notes:</span>
                <div className="ml-4 text-sm text-muted-foreground">{member[0].notes}</div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Contact Information</CardTitle>
            <CardDescription>Email and phone details</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {member[0].email && (
              <div>
                <span className="font-semibold">Email:</span>{" "}
                <a href={`mailto:${member[0].email}`} className="text-primary hover:underline">
                  {member[0].email}
                </a>
              </div>
            )}
            
            {member[0].mobilePhone && (
              <div>
                <span className="font-semibold">Mobile:</span>{" "}
                <a href={`tel:${member[0].mobilePhone}`} className="text-primary hover:underline">
                  {member[0].mobilePhone}
                </a>
              </div>
            )}

            {!member[0].email && !member[0].mobilePhone && (
              <p className="text-muted-foreground">No contact information available</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Family Information</CardTitle>
            <CardDescription>Associated family details</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {family.length > 0 && (
              <>
                <div>
                  <span className="font-semibold">Family:</span>{" "}
                  <Link 
                    href={`/families/${family[0].id}`}
                    className="text-primary hover:underline"
                  >
                    {family[0].familyName}
                  </Link>
                </div>
                
                {family[0].addressLine1 && (
                  <div>
                    <span className="font-semibold">Family Address:</span>
                    <div className="ml-4 text-sm">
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
                    <span className="font-semibold">Family Phone:</span>{" "}
                    {family[0].homePhone}
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>

        {member[0].hebrewFirstName && (
          <Card>
            <CardHeader>
              <CardTitle>Hebrew Information</CardTitle>
              <CardDescription>Hebrew name and details</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-2xl text-center py-4" dir="rtl">
                {member[0].hebrewFirstName} {member[0].hebrewLastName}
              </div>
              <div className="text-center text-muted-foreground">
                {member[0].firstName} {member[0].lastName}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}