import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { db, families } from "@/lib/db";

export default async function FamiliesPage() {
  const familiesList = await db.select().from(families).orderBy(families.familyName);

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Families</h1>
        <div className="flex gap-2">
          <Button asChild variant="outline">
            <Link href="/families/import">Import CSV</Link>
          </Button>
          <Button asChild>
            <Link href="/families/new">Add Family</Link>
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Families</CardTitle>
          <CardDescription>
            Manage families in your synagogue
          </CardDescription>
        </CardHeader>
        <CardContent>
          {familiesList.length === 0 ? (
            <p className="text-muted-foreground py-8 text-center">
              No families found. Add your first family to get started.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Family Name</TableHead>
                  <TableHead>Address</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {familiesList.map((family) => (
                  <TableRow key={family.id}>
                    <TableCell className="font-medium">
                      {family.familyName}
                    </TableCell>
                    <TableCell>
                      {family.addressLine1 && (
                        <>
                          {family.addressLine1}
                          {family.city && `, ${family.city}`}
                          {family.state && `, ${family.state}`}
                        </>
                      )}
                    </TableCell>
                    <TableCell>{family.homePhone}</TableCell>
                    <TableCell>{family.email}</TableCell>
                    <TableCell>
                      <span className="capitalize">{family.status}</span>
                    </TableCell>
                    <TableCell>
                      <Button asChild variant="ghost" size="sm">
                        <Link href={`/families/${family.id}`}>View</Link>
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