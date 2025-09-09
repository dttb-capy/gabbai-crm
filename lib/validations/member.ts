import { z } from "zod"

// Schema for creating a new member
export const createMemberSchema = z.object({
  familyId: z.number().int().positive("Valid family ID required"),
  firstName: z.string().min(1, "First name is required").max(100),
  lastName: z.string().min(1, "Last name is required").max(100),
  hebrewFirstName: z.string().max(100).optional(),
  hebrewLastName: z.string().max(100).optional(),
  birthDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD").optional(),
  email: z.string().email("Invalid email format").max(100).optional(),
  mobilePhone: z.string().regex(/^[\d\s\-\(\)\+\.]+$/, "Invalid phone format").max(20).optional(),
  gender: z.enum(["male", "female", "other"]).optional(),
  memberType: z.enum(["adult", "child"]).default("adult"),
  relationshipToHead: z.enum(["head", "spouse", "child", "other"]).optional(),
  isDeceased: z.boolean().default(false),
  notes: z.string().max(1000).optional(),
})

// Schema for updating a member
export const updateMemberSchema = createMemberSchema.partial().omit({ familyId: true })

// Schema for member ID parameter
export const memberIdSchema = z.object({
  id: z.string().regex(/^\d+$/, "Invalid member ID").transform(Number),
})

// Type exports
export type CreateMemberInput = z.infer<typeof createMemberSchema>
export type UpdateMemberInput = z.infer<typeof updateMemberSchema>
export type MemberIdParam = z.infer<typeof memberIdSchema>