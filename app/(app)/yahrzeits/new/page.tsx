"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { CalendarDays, ArrowLeft } from "lucide-react"
import Link from "next/link"
import { toast } from "sonner"
import { gregorianToHebrew } from "@/lib/hebrew-calendar"

const formSchema = z.object({
  familyId: z.string().min(1, "Family is required"),
  memberId: z.string().optional(),
  deceasedName: z.string().min(1, "Deceased name is required"),
  deceasedHebrewName: z.string().optional(),
  deathDateEnglish: z.string().min(1, "Death date is required"),
  relationship: z.string().optional(),
  plaqueLocation: z.string().optional(),
  notes: z.string().optional(),
  notificationEnabled: z.boolean().default(true),
})

export default function NewYahrzeitPage() {
  const router = useRouter()
  const [families, setFamilies] = useState([])
  const [members, setMembers] = useState([])
  const [selectedFamilyId, setSelectedFamilyId] = useState("")
  const [hebrewDate, setHebrewDate] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      familyId: "",
      memberId: "",
      deceasedName: "",
      deceasedHebrewName: "",
      deathDateEnglish: "",
      relationship: "",
      plaqueLocation: "",
      notes: "",
      notificationEnabled: true,
    },
  })

  // Fetch families on mount
  useEffect(() => {
    fetch("/api/families")
      .then((res) => res.json())
      .then((data) => setFamilies(data.data || []))
      .catch((err) => console.error("Error fetching families:", err))
  }, [])

  // Fetch members when family is selected
  useEffect(() => {
    if (selectedFamilyId) {
      fetch(`/api/members?familyId=${selectedFamilyId}`)
        .then((res) => res.json())
        .then((data) => setMembers(data.data || []))
        .catch((err) => console.error("Error fetching members:", err))
    }
  }, [selectedFamilyId])

  // Update Hebrew date when English date changes
  const handleDateChange = (date: string) => {
    form.setValue("deathDateEnglish", date)
    if (date) {
      const { displayString } = gregorianToHebrew(new Date(date))
      setHebrewDate(displayString)
    }
  }

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    setIsLoading(true)
    try {
      const response = await fetch("/api/yahrzeits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          familyId: parseInt(values.familyId),
          memberId: values.memberId ? parseInt(values.memberId) : undefined,
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || "Failed to create yahrzeit")
      }

      toast.success("Yahrzeit created successfully")
      router.push("/yahrzeits")
    } catch (error) {
      console.error("Error creating yahrzeit:", error)
      toast.error(error.message || "Failed to create yahrzeit")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="container mx-auto p-6 max-w-2xl">
      <div className="mb-6">
        <Link href="/yahrzeits">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Yahrzeits
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CalendarDays className="h-5 w-5" />
            Add New Yahrzeit
          </CardTitle>
          <CardDescription>
            Record a memorial anniversary for tracking and notifications
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Family Selection */}
            <div className="space-y-2">
              <Label htmlFor="familyId">Family *</Label>
              <Select
                value={form.watch("familyId")}
                onValueChange={(value) => {
                  form.setValue("familyId", value)
                  setSelectedFamilyId(value)
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a family" />
                </SelectTrigger>
                <SelectContent>
                  {families.map((family: any) => (
                    <SelectItem key={family.id} value={family.id.toString()}>
                      {family.familyName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {form.formState.errors.familyId && (
                <p className="text-sm text-red-500">
                  {form.formState.errors.familyId.message}
                </p>
              )}
            </div>

            {/* Member Selection (Optional) */}
            {members.length > 0 && (
              <div className="space-y-2">
                <Label htmlFor="memberId">Family Member (Optional)</Label>
                <Select
                  value={form.watch("memberId")}
                  onValueChange={(value) => form.setValue("memberId", value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a member (optional)" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">None</SelectItem>
                    {members.map((member: any) => (
                      <SelectItem key={member.id} value={member.id.toString()}>
                        {member.firstName} {member.lastName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Deceased Name */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="deceasedName">Deceased Name *</Label>
                <Input
                  {...form.register("deceasedName")}
                  placeholder="John Doe"
                />
                {form.formState.errors.deceasedName && (
                  <p className="text-sm text-red-500">
                    {form.formState.errors.deceasedName.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="deceasedHebrewName">Hebrew Name</Label>
                <Input
                  {...form.register("deceasedHebrewName")}
                  placeholder="יוחנן בן יעקב"
                  dir="rtl"
                  className="text-right"
                />
              </div>
            </div>

            {/* Death Date */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="deathDateEnglish">Death Date *</Label>
                <Input
                  type="date"
                  value={form.watch("deathDateEnglish")}
                  onChange={(e) => handleDateChange(e.target.value)}
                />
                {form.formState.errors.deathDateEnglish && (
                  <p className="text-sm text-red-500">
                    {form.formState.errors.deathDateEnglish.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label>Hebrew Date</Label>
                <div className="p-2 border rounded-md bg-gray-50">
                  {hebrewDate || "Select a date"}
                </div>
              </div>
            </div>

            {/* Relationship */}
            <div className="space-y-2">
              <Label htmlFor="relationship">Relationship</Label>
              <Select
                value={form.watch("relationship")}
                onValueChange={(value) => form.setValue("relationship", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select relationship" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Father">Father</SelectItem>
                  <SelectItem value="Mother">Mother</SelectItem>
                  <SelectItem value="Spouse">Spouse</SelectItem>
                  <SelectItem value="Son">Son</SelectItem>
                  <SelectItem value="Daughter">Daughter</SelectItem>
                  <SelectItem value="Brother">Brother</SelectItem>
                  <SelectItem value="Sister">Sister</SelectItem>
                  <SelectItem value="Grandfather">Grandfather</SelectItem>
                  <SelectItem value="Grandmother">Grandmother</SelectItem>
                  <SelectItem value="Friend">Friend</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Plaque Location */}
            <div className="space-y-2">
              <Label htmlFor="plaqueLocation">Memorial Plaque Location</Label>
              <Input
                {...form.register("plaqueLocation")}
                placeholder="Row A, Position 5"
              />
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                {...form.register("notes")}
                placeholder="Additional information..."
                rows={3}
              />
            </div>

            {/* Notifications */}
            <div className="flex items-center space-x-2">
              <Checkbox
                id="notificationEnabled"
                checked={form.watch("notificationEnabled")}
                onCheckedChange={(checked) =>
                  form.setValue("notificationEnabled", checked as boolean)
                }
              />
              <Label htmlFor="notificationEnabled">
                Enable email notifications for this yahrzeit
              </Label>
            </div>

            {/* Submit Button */}
            <div className="flex gap-4">
              <Button type="submit" disabled={isLoading}>
                {isLoading ? "Creating..." : "Create Yahrzeit"}
              </Button>
              <Link href="/yahrzeits">
                <Button type="button" variant="outline">
                  Cancel
                </Button>
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}