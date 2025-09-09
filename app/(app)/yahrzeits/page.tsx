import { db, yahrzeits, families } from "@/lib/db";
import { eq, asc } from "drizzle-orm";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Plus, Calendar, Bell, Edit, Eye } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatYahrzeitNotification } from "@/lib/hebrew-calendar";

export default async function YahrzeitsPage() {
  // Fetch all yahrzeits with family information
  const allYahrzeits = await db
    .select({
      id: yahrzeits.id,
      deceasedName: yahrzeits.deceasedName,
      deceasedHebrewName: yahrzeits.deceasedHebrewName,
      deathDateEnglish: yahrzeits.deathDateEnglish,
      deathDateHebrew: yahrzeits.deathDateHebrew,
      nextObservance: yahrzeits.nextObservance,
      relationship: yahrzeits.relationship,
      notificationEnabled: yahrzeits.notificationEnabled,
      familyId: yahrzeits.familyId,
      familyName: families.familyName,
    })
    .from(yahrzeits)
    .leftJoin(families, eq(yahrzeits.familyId, families.id))
    .orderBy(asc(yahrzeits.nextObservance));

  // Calculate days until for each yahrzeit
  const yahrzeitsWithDays = allYahrzeits.map((y) => {
    const today = new Date();
    const observance = new Date(y.nextObservance);
    const daysUntil = Math.ceil(
      (observance.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
    );
    return { ...y, daysUntil };
  });

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">Yahrzeits</h1>
          <p className="text-gray-600 mt-1">Memorial anniversaries</p>
        </div>
        <div className="flex gap-2">
          <Link href="/yahrzeits/calendar">
            <Button variant="outline">
              <Calendar className="h-4 w-4 mr-2" />
              Calendar View
            </Button>
          </Link>
          <Link href="/yahrzeits/new">
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Yahrzeit
            </Button>
          </Link>
        </div>
      </div>

      {yahrzeitsWithDays.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-1">
            No yahrzeits recorded
          </h3>
          <p className="text-gray-500 mb-4">
            Start by adding memorial anniversaries to track
          </p>
          <Link href="/yahrzeits/new">
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add First Yahrzeit
            </Button>
          </Link>
        </div>
      ) : (
        <div className="bg-white shadow-md rounded-lg overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Deceased
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Hebrew Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Next Observance
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Family
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {yahrzeitsWithDays.map((yahrzeit) => (
                <tr key={yahrzeit.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {yahrzeit.deceasedName}
                      </div>
                      {yahrzeit.deceasedHebrewName && (
                        <div className="text-sm text-gray-500" dir="rtl">
                          {yahrzeit.deceasedHebrewName}
                        </div>
                      )}
                      {yahrzeit.relationship && (
                        <div className="text-xs text-gray-400">
                          {yahrzeit.relationship}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {yahrzeit.deathDateHebrew}
                    </div>
                    <div className="text-xs text-gray-500">
                      {new Date(yahrzeit.deathDateEnglish).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {new Date(yahrzeit.nextObservance).toLocaleDateString()}
                    </div>
                    <div className="text-xs">
                      {yahrzeit.daysUntil === 0 && (
                        <Badge variant="destructive">Today</Badge>
                      )}
                      {yahrzeit.daysUntil === 1 && (
                        <Badge variant="destructive">Tomorrow</Badge>
                      )}
                      {yahrzeit.daysUntil > 1 && yahrzeit.daysUntil <= 7 && (
                        <Badge variant="default">In {yahrzeit.daysUntil} days</Badge>
                      )}
                      {yahrzeit.daysUntil > 7 && yahrzeit.daysUntil <= 30 && (
                        <Badge variant="secondary">In {yahrzeit.daysUntil} days</Badge>
                      )}
                      {yahrzeit.daysUntil > 30 && (
                        <span className="text-gray-500">In {yahrzeit.daysUntil} days</span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <Link
                      href={`/families/${yahrzeit.familyId}`}
                      className="text-sm text-blue-600 hover:text-blue-900"
                    >
                      {yahrzeit.familyName}
                    </Link>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {yahrzeit.notificationEnabled ? (
                      <Badge variant="outline" className="text-green-600">
                        <Bell className="h-3 w-3 mr-1" />
                        Notifications On
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="text-gray-400">
                        Notifications Off
                      </Badge>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex gap-2">
                      <Link href={`/yahrzeits/${yahrzeit.id}`}>
                        <Button variant="ghost" size="sm">
                          <Eye className="h-4 w-4" />
                        </Button>
                      </Link>
                      <Link href={`/yahrzeits/${yahrzeit.id}/edit`}>
                        <Button variant="ghost" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}