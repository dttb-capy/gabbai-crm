import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { db, donations, families } from "@/lib/db";
import { desc, eq, sql } from "drizzle-orm";
import { format } from "date-fns";

export async function RecentDonationsWidget() {
  // Get recent donations
  const recentDonations = await db
    .select({
      donation: donations,
      family: families,
    })
    .from(donations)
    .leftJoin(families, eq(donations.familyId, families.id))
    .orderBy(desc(donations.donationDate), desc(donations.createdAt))
    .limit(5);

  // Get current month total
  const currentMonth = new Date();
  const startOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);
  const endOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0);

  const [monthTotal] = await db
    .select({
      total: sql<string>`COALESCE(SUM(CAST(${donations.amount} AS DECIMAL)), 0)`,
    })
    .from(donations)
    .where(
      sql`${donations.donationDate} >= ${startOfMonth.toISOString().split('T')[0]}::date 
      AND ${donations.donationDate} <= ${endOfMonth.toISOString().split('T')[0]}::date`
    );

  const formatCurrency = (amount: string) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(parseFloat(amount));
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Donations</CardTitle>
        <CardDescription>
          Latest contributions • {format(currentMonth, "MMMM")} Total: {formatCurrency(monthTotal.total || "0")}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {recentDonations.length === 0 ? (
          <p className="text-sm text-muted-foreground">No donations recorded yet</p>
        ) : (
          <div className="space-y-4">
            {recentDonations.map(({ donation, family }) => (
              <div key={donation.id} className="flex items-start justify-between space-x-4">
                <div className="flex-1 space-y-1">
                  <p className="text-sm font-medium leading-none">
                    {family?.familyName || "Unknown Family"}
                  </p>
                  <div className="flex items-center gap-2">
                    <p className="text-sm text-muted-foreground">
                      {format(new Date(donation.donationDate), "MMM d")}
                    </p>
                    {donation.fundName && (
                      <>
                        <span className="text-muted-foreground">•</span>
                        <p className="text-sm text-muted-foreground">{donation.fundName}</p>
                      </>
                    )}
                    {donation.tributeType && (
                      <>
                        <span className="text-muted-foreground">•</span>
                        <p className="text-sm text-muted-foreground">{donation.tributeType}</p>
                      </>
                    )}
                  </div>
                </div>
                <div className="text-sm font-semibold">
                  {formatCurrency(donation.amount)}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}