import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { UpcomingYahrzeitsWidget } from "@/components/dashboard/upcoming-yahrzeits";
import { RecentDonationsWidget } from "@/components/dashboard/recent-donations";
import { db, families, members, yahrzeits, donations } from "@/lib/db";
import { sql } from "drizzle-orm";

export default async function DashboardPage() {
  // Get counts for dashboard stats
  const [familyCount] = await db.select({ count: sql<number>`count(*)` }).from(families);
  const [memberCount] = await db.select({ count: sql<number>`count(*)` }).from(members);
  const [yahrzeitCount] = await db.select({ count: sql<number>`count(*)` }).from(yahrzeits);
  
  // Get YTD donations total
  const currentYear = new Date().getFullYear();
  const [ytdDonations] = await db
    .select({
      total: sql<string>`COALESCE(SUM(CAST(${donations.amount} AS DECIMAL)), 0)`,
    })
    .from(donations)
    .where(
      sql`EXTRACT(YEAR FROM ${donations.donationDate}) = ${currentYear}`
    );

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Dashboard</h1>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6">
        <Card>
          <CardHeader>
            <CardTitle>Total Families</CardTitle>
            <CardDescription>Active families in the system</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{Number(familyCount.count)}</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Total Members</CardTitle>
            <CardDescription>All members across families</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{Number(memberCount.count)}</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Total Yahrzeits</CardTitle>
            <CardDescription>Memorial anniversaries tracked</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{Number(yahrzeitCount.count)}</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>YTD Donations</CardTitle>
            <CardDescription>Total donations this year</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {new Intl.NumberFormat("en-US", {
                style: "currency",
                currency: "USD",
              }).format(parseFloat(ytdDonations.total || "0"))}
            </p>
          </CardContent>
        </Card>
      </div>
      
      {/* Dashboard Widgets */}
      <div className="grid gap-4 md:grid-cols-2">
        <UpcomingYahrzeitsWidget />
        <RecentDonationsWidget />
      </div>
    </div>
  );
}