import { db, yahrzeits, families } from "@/lib/db";
import { eq, asc, and, gte, lte, sql } from "drizzle-orm";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CalendarDays, Bell } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export async function UpcomingYahrzeitsWidget() {
  // Get yahrzeits in the next 30 days
  const today = new Date();
  const thirtyDaysFromNow = new Date();
  thirtyDaysFromNow.setDate(today.getDate() + 30);

  const upcomingYahrzeits = await db
    .select({
      id: yahrzeits.id,
      deceasedName: yahrzeits.deceasedName,
      deceasedHebrewName: yahrzeits.deceasedHebrewName,
      deathDateHebrew: yahrzeits.deathDateHebrew,
      nextObservance: yahrzeits.nextObservance,
      relationship: yahrzeits.relationship,
      familyId: yahrzeits.familyId,
      familyName: families.familyName,
    })
    .from(yahrzeits)
    .leftJoin(families, eq(yahrzeits.familyId, families.id))
    .where(
      and(
        gte(yahrzeits.nextObservance, today.toISOString().split('T')[0]),
        lte(yahrzeits.nextObservance, thirtyDaysFromNow.toISOString().split('T')[0])
      )
    )
    .orderBy(asc(yahrzeits.nextObservance))
    .limit(5);

  // Calculate days until for each
  const yahrzeitsWithDays = upcomingYahrzeits.map((y) => {
    const observance = new Date(y.nextObservance);
    const daysUntil = Math.ceil(
      (observance.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
    );
    return { ...y, daysUntil };
  });

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <div>
            <CardTitle className="flex items-center gap-2">
              <CalendarDays className="h-5 w-5" />
              Upcoming Yahrzeits
            </CardTitle>
            <CardDescription>Memorial anniversaries in the next 30 days</CardDescription>
          </div>
          <Link href="/yahrzeits">
            <Button variant="outline" size="sm">View All</Button>
          </Link>
        </div>
      </CardHeader>
      <CardContent>
        {yahrzeitsWithDays.length === 0 ? (
          <div className="text-center py-6 text-gray-500">
            <CalendarDays className="h-8 w-8 mx-auto mb-2 text-gray-400" />
            <p className="text-sm">No yahrzeits in the next 30 days</p>
          </div>
        ) : (
          <div className="space-y-4">
            {yahrzeitsWithDays.map((yahrzeit) => (
              <div
                key={yahrzeit.id}
                className="flex items-start justify-between pb-3 border-b last:border-0 last:pb-0"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-sm">{yahrzeit.deceasedName}</p>
                    {yahrzeit.daysUntil === 0 && (
                      <Badge variant="destructive" className="text-xs">Today</Badge>
                    )}
                    {yahrzeit.daysUntil === 1 && (
                      <Badge variant="destructive" className="text-xs">Tomorrow</Badge>
                    )}
                    {yahrzeit.daysUntil > 1 && yahrzeit.daysUntil <= 7 && (
                      <Badge variant="default" className="text-xs">
                        {yahrzeit.daysUntil} days
                      </Badge>
                    )}
                    {yahrzeit.daysUntil > 7 && (
                      <Badge variant="secondary" className="text-xs">
                        {yahrzeit.daysUntil} days
                      </Badge>
                    )}
                  </div>
                  {yahrzeit.deceasedHebrewName && (
                    <p className="text-xs text-gray-500" dir="rtl">
                      {yahrzeit.deceasedHebrewName}
                    </p>
                  )}
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <span>{yahrzeit.deathDateHebrew}</span>
                    <span>•</span>
                    <span>{new Date(yahrzeit.nextObservance).toLocaleDateString()}</span>
                  </div>
                  <Link
                    href={`/families/${yahrzeit.familyId}`}
                    className="text-xs text-blue-600 hover:text-blue-800"
                  >
                    {yahrzeit.familyName}
                  </Link>
                </div>
                <Bell className="h-4 w-4 text-gray-400" />
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}