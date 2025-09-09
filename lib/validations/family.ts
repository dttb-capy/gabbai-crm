import { z } from "zod"

// Schema for creating a new family
export const createFamilySchema = z.object({
  familyName: z.string().min(1, "Family name is required").max(100),
  addressLine1: z.string().max(200).optional(),
  addressLine2: z.string().max(200).optional(),
  city: z.string().max(100).optional(),
  state: z.string().length(2, "State must be 2 characters").optional(),
  zipCode: z.string().regex(/^\d{5}(-\d{4})?$/, "Invalid zip code format").optional(),
  country: z.string().max(100).default("USA"),
  homePhone: z.string().regex(/^[\d\s\-\(\)\+\.]+$/, "Invalid phone format").max(20).optional(),
  email: z.string().email("Invalid email format").max(100).optional(),
  status: z.enum(["active", "inactive", "prospective"]).default("active"),
  notes: z.string().max(1000).optional(),
})

// Schema for updating a family
export const updateFamilySchema = createFamilySchema.partial()

// Schema for family ID parameter
export const familyIdSchema = z.object({
  id: z.string().regex(/^\d+$/, "Invalid family ID").transform(Number),
})

// Type exports
export type CreateFamilyInput = z.infer<typeof createFamilySchema>
export type UpdateFamilyInput = z.infer<typeof updateFamilySchema>
export type FamilyIdParam = z.infer<typeof familyIdSchema>