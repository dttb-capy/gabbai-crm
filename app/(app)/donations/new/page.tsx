"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { createDonationSchema, type CreateDonation } from "@/lib/validations/donation";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

interface Family {
  id: number;
  familyName: string;
}

interface Member {
  id: number;
  firstName: string;
  lastName: string;
  familyId: number;
}

interface Fund {
  id: number;
  fundName: string;
  defaultAmount: string | null;
  description: string | null;
}

export default function NewDonationPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [families, setFamilies] = useState<Family[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [funds, setFunds] = useState<Fund[]>([]);
  const [filteredMembers, setFilteredMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(false);

  const form = useForm<CreateDonation>({
    resolver: zodResolver(createDonationSchema),
    defaultValues: {
      familyId: 0,
      amount: "",
      donationDate: new Date().toISOString().split("T")[0],
      paymentMethod: "Cash",
      acknowledged: false,
      taxDeductible: true,
      receiptSent: false,
    },
  });

  useEffect(() => {
    fetchFamilies();
    fetchMembers();
    fetchFunds();
  }, []);

  useEffect(() => {
    const familyId = form.watch("familyId");
    if (familyId) {
      setFilteredMembers(members.filter(m => m.familyId === familyId));
    } else {
      setFilteredMembers([]);
    }
  }, [form.watch("familyId"), members]);

  const fetchFamilies = async () => {
    try {
      const response = await fetch("/api/families");
      if (!response.ok) throw new Error("Failed to fetch families");
      const data = await response.json();
      setFamilies(data.families);
    } catch (error) {
      console.error("Error fetching families:", error);
    }
  };

  const fetchMembers = async () => {
    try {
      const response = await fetch("/api/members");
      if (!response.ok) throw new Error("Failed to fetch members");
      const data = await response.json();
      setMembers(data.members);
    } catch (error) {
      console.error("Error fetching members:", error);
    }
  };

  const fetchFunds = async () => {
    try {
      const response = await fetch("/api/donations/funds?active=true");
      if (!response.ok) throw new Error("Failed to fetch funds");
      const data = await response.json();
      setFunds(data);
    } catch (error) {
      console.error("Error fetching funds:", error);
    }
  };

  const onSubmit = async (data: CreateDonation) => {
    setLoading(true);
    try {
      const response = await fetch("/api/donations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to create donation");
      }

      toast({
        title: "Success",
        description: "Donation created successfully",
      });

      router.push("/donations");
    } catch (error) {
      console.error("Error creating donation:", error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create donation",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleFundChange = (fundName: string) => {
    form.setValue("fundName", fundName);
    const fund = funds.find(f => f.fundName === fundName);
    if (fund?.defaultAmount) {
      form.setValue("amount", fund.defaultAmount);
    }
  };

  return (
    <div>
      <div className="flex items-center gap-4 mb-8">
        <Link href="/donations">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold">Add Donation</h1>
          <p className="text-muted-foreground mt-2">Record a new donation or contribution</p>
        </div>
      </div>

      <Card className="max-w-3xl">
        <CardHeader>
          <CardTitle>Donation Details</CardTitle>
          <CardDescription>Enter the donation information below</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="familyId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Family *</FormLabel>
                      <Select
                        onValueChange={(value) => field.onChange(parseInt(value))}
                        value={field.value?.toString()}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a family" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {families.map((family) => (
                            <SelectItem key={family.id} value={family.id.toString()}>
                              {family.familyName}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="memberId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Member (Optional)</FormLabel>
                      <Select
                        onValueChange={(value) => field.onChange(value === "none" ? null : parseInt(value))}
                        value={field.value?.toString() || "none"}
                        disabled={!form.watch("familyId")}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a member" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="none">No specific member</SelectItem>
                          {filteredMembers.map((member) => (
                            <SelectItem key={member.id} value={member.id.toString()}>
                              {member.firstName} {member.lastName}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormDescription>Optionally associate with a specific family member</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="amount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Amount *</FormLabel>
                      <FormControl>
                        <Input
                          type="text"
                          placeholder="100.00"
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>Enter amount in dollars (e.g., 100.00)</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="donationDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Donation Date *</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="fundName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Fund</FormLabel>
                      <Select
                        onValueChange={handleFundChange}
                        value={field.value || ""}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a fund" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="">General Fund</SelectItem>
                          {funds.map((fund) => (
                            <SelectItem key={fund.id} value={fund.fundName}>
                              {fund.fundName}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="paymentMethod"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Payment Method</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value || ""}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select payment method" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Cash">Cash</SelectItem>
                          <SelectItem value="Check">Check</SelectItem>
                          <SelectItem value="Credit Card">Credit Card</SelectItem>
                          <SelectItem value="ACH">ACH Transfer</SelectItem>
                          <SelectItem value="Online">Online</SelectItem>
                          <SelectItem value="Other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {form.watch("paymentMethod") === "Check" && (
                <FormField
                  control={form.control}
                  name="checkNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Check Number</FormLabel>
                      <FormControl>
                        <Input {...field} value={field.value || ""} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              <div className="space-y-4 border-t pt-4">
                <h3 className="font-semibold">Tribute Information (Optional)</h3>
                
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="tributeType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Tribute Type</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value || ""}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select tribute type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="">None</SelectItem>
                            <SelectItem value="In Memory Of">In Memory Of</SelectItem>
                            <SelectItem value="In Honor Of">In Honor Of</SelectItem>
                            <SelectItem value="Speedy Recovery">Speedy Recovery</SelectItem>
                            <SelectItem value="Other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="honoreeName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Honoree Name</FormLabel>
                        <FormControl>
                          <Input {...field} value={field.value || ""} placeholder="Name of person being honored" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="tributeMessage"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tribute Message</FormLabel>
                      <FormControl>
                        <Textarea {...field} value={field.value || ""} placeholder="Optional message" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="space-y-4 border-t pt-4">
                <h3 className="font-semibold">Administrative</h3>
                
                <div className="space-y-3">
                  <FormField
                    control={form.control}
                    name="taxDeductible"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                        <FormControl>
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                        <div className="space-y-1 leading-none">
                          <FormLabel>Tax Deductible</FormLabel>
                        </div>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="acknowledged"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                        <FormControl>
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                        <div className="space-y-1 leading-none">
                          <FormLabel>Acknowledged</FormLabel>
                        </div>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="receiptSent"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                        <FormControl>
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                        <div className="space-y-1 leading-none">
                          <FormLabel>Receipt Sent</FormLabel>
                        </div>
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Notes</FormLabel>
                    <FormControl>
                      <Textarea {...field} value={field.value || ""} placeholder="Any additional notes" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex justify-end gap-4">
                <Link href="/donations">
                  <Button type="button" variant="outline">Cancel</Button>
                </Link>
                <Button type="submit" disabled={loading}>
                  {loading ? "Creating..." : "Create Donation"}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}