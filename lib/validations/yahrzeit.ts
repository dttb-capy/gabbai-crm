import { z } from "zod"

// Schema for creating a new yahrzeit
export const createYahrzeitSchema = z.object({
  familyId: z.number().int().positive("Valid family ID required"),
  memberId: z.number().int().positive().optional(),
  deceasedName: z.string().min(1, "Deceased name is required").max(200),
  deceasedHebrewName: z.string().max(200).optional(),
  deathDateEnglish: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD"),
  relationship: z.string().max(100).optional(),
  plaqueLocation: z.string().max(100).optional(),
  notes: z.string().max(1000).optional(),
  notificationEnabled: z.boolean().default(true),
})

// Schema for updating a yahrzeit
export const updateYahrzeitSchema = createYahrzeitSchema.partial().omit({ familyId: true })

// Schema for yahrzeit ID parameter
export const yahrzeitIdSchema = z.object({
  id: z.string().regex(/^\d+$/, "Invalid yahrzeit ID").transform(Number),
})

// Type exports
export type CreateYahrzeitInput = z.infer<typeof createYahrzeitSchema>
export type UpdateYahrzeitInput = z.infer<typeof updateYahrzeitSchema>
export type YahrzeitIdParam = z.infer<typeof yahrzeitIdSchema>