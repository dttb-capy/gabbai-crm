"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit, Trash2, Receipt } from "lucide-react";
import { format } from "date-fns";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";

interface Donation {
  donation: {
    id: number;
    familyId: number;
    memberId: number | null;
    amount: string;
    donationDate: string;
    fundName: string | null;
    paymentMethod: string | null;
    checkNumber: string | null;
    tributeType: string | null;
    honoreeName: string | null;
    acknowledged: boolean;
    receiptSent: boolean;
  };
  family: {
    id: number;
    familyName: string;
  } | null;
  member: {
    id: number;
    firstName: string;
    lastName: string;
  } | null;
}

export default function DonationsPage() {
  const [donations, setDonations] = useState<Donation[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    fetchDonations();
  }, []);

  const fetchDonations = async () => {
    try {
      const response = await fetch("/api/donations");
      if (!response.ok) throw new Error("Failed to fetch donations");
      const data = await response.json();
      setDonations(data.donations);
    } catch (error) {
      console.error("Error fetching donations:", error);
      toast({
        title: "Error",
        description: "Failed to load donations",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;

    try {
      const response = await fetch(`/api/donations/${deleteId}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Failed to delete donation");

      toast({
        title: "Success",
        description: "Donation deleted successfully",
      });

      fetchDonations();
    } catch (error) {
      console.error("Error deleting donation:", error);
      toast({
        title: "Error",
        description: "Failed to delete donation",
        variant: "destructive",
      });
    } finally {
      setDeleteId(null);
    }
  };

  const formatCurrency = (amount: string) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(parseFloat(amount));
  };

  const getPaymentMethodBadge = (method: string | null) => {
    if (!method) return null;
    
    const colors: Record<string, string> = {
      "Cash": "bg-green-100 text-green-800",
      "Check": "bg-blue-100 text-blue-800",
      "Credit Card": "bg-purple-100 text-purple-800",
      "ACH": "bg-yellow-100 text-yellow-800",
      "Online": "bg-indigo-100 text-indigo-800",
    };

    return (
      <Badge className={colors[method] || "bg-gray-100 text-gray-800"}>
        {method}
      </Badge>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p>Loading donations...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold">Donations</h1>
          <p className="text-muted-foreground mt-2">Manage all donations and contributions</p>
        </div>
        <Link href="/donations/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Add Donation
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Donations</CardTitle>
          <CardDescription>
            {donations.length} {donations.length === 1 ? "donation" : "donations"} found
          </CardDescription>
        </CardHeader>
        <CardContent>
          {donations.length === 0 ? (
            <p className="text-center py-8 text-muted-foreground">
              No donations recorded yet. Click "Add Donation" to get started.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Family</TableHead>
                  <TableHead>Member</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Fund</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead>Tribute</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {donations.map(({ donation, family, member }) => (
                  <TableRow key={donation.id}>
                    <TableCell>
                      {format(new Date(donation.donationDate), "MMM d, yyyy")}
                    </TableCell>
                    <TableCell className="font-medium">
                      {family?.familyName || "Unknown"}
                    </TableCell>
                    <TableCell>
                      {member ? `${member.firstName} ${member.lastName}` : "-"}
                    </TableCell>
                    <TableCell className="font-semibold">
                      {formatCurrency(donation.amount)}
                    </TableCell>
                    <TableCell>{donation.fundName || "General Fund"}</TableCell>
                    <TableCell>{getPaymentMethodBadge(donation.paymentMethod)}</TableCell>
                    <TableCell>
                      {donation.tributeType && (
                        <div className="text-sm">
                          <div className="font-medium">{donation.tributeType}</div>
                          {donation.honoreeName && (
                            <div className="text-muted-foreground">{donation.honoreeName}</div>
                          )}
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        {donation.acknowledged && (
                          <Badge variant="outline" className="text-xs">Ack'd</Badge>
                        )}
                        {donation.receiptSent && (
                          <Badge variant="outline" className="text-xs">Receipt</Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Link href={`/donations/${donation.id}/edit`}>
                          <Button variant="ghost" size="sm">
                            <Edit className="h-4 w-4" />
                          </Button>
                        </Link>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setDeleteId(donation.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Donation</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this donation? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}