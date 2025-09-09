import { db, members, families } from "@/lib/db";
import { eq } from "drizzle-orm";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function MembersPage() {
  const membersList = await db
    .select({
      member: members,
      family: families,
    })
    .from(members)
    .leftJoin(families, eq(members.familyId, families.id))
    .orderBy(members.lastName, members.firstName);

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Members</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Members</CardTitle>
          <CardDescription>
            View all members across all families
          </CardDescription>
        </CardHeader>
        <CardContent>
          {membersList.length === 0 ? (
            <p className="text-muted-foreground py-8 text-center">
              No members found. Add members through their family page.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Hebrew Name</TableHead>
                  <TableHead>Family</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Birthday</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {membersList.map(({ member, family }) => (
                  <TableRow key={member.id}>
                    <TableCell className="font-medium">
                      <Link
                        href={`/members/${member.id}`}
                        className="text-primary hover:underline"
                      >
                        {member.firstName} {member.lastName}
                      </Link>
                    </TableCell>
                    <TableCell>
                      {member.hebrewFirstName && (
                        <>
                          {member.hebrewFirstName} {member.hebrewLastName}
                        </>
                      )}
                    </TableCell>
                    <TableCell>
                      {family && (
                        <Link
                          href={`/families/${family.id}`}
                          className="text-primary hover:underline"
                        >
                          {family.familyName}
                        </Link>
                      )}
                    </TableCell>
                    <TableCell>{member.email}</TableCell>
                    <TableCell>{member.mobilePhone}</TableCell>
                    <TableCell>
                      {member.birthDate &&
                        new Date(member.birthDate).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <Button asChild variant="ghost" size="sm">
                        <Link href={`/families/${member.familyId}`}>
                          View Family
                        </Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}