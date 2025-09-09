import { z } from "zod";

// Base donation schema
export const baseDonationSchema = z.object({
  familyId: z.number().min(1, "Family is required"),
  memberId: z.number().optional().nullable(),
  amount: z.string().regex(/^\d+(\.\d{0,2})?$/, "Invalid amount format"),
  donationDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format"),
  fundName: z.string().optional().nullable(),
  paymentMethod: z.enum(["Cash", "Check", "Credit Card", "ACH", "Online", "Other"]).optional().nullable(),
  checkNumber: z.string().optional().nullable(),
  tributeType: z.enum(["In Memory Of", "In Honor Of", "Speedy Recovery", "Other"]).optional().nullable(),
  honoreeName: z.string().optional().nullable(),
  tributeMessage: z.string().optional().nullable(),
  acknowledged: z.boolean().default(false),
  acknowledgmentDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format").optional().nullable(),
  taxDeductible: z.boolean().default(true),
  receiptSent: z.boolean().default(false),
  receiptSentDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format").optional().nullable(),
  notes: z.string().optional().nullable(),
  quickbooksId: z.string().optional().nullable(),
  stripePaymentId: z.string().optional().nullable(),
});

// Create donation schema
export const createDonationSchema = baseDonationSchema;

// Update donation schema (all fields optional except id)
export const updateDonationSchema = baseDonationSchema.partial();

// Donation fund schemas
export const donationFundSchema = z.object({
  fundName: z.string().min(1, "Fund name is required"),
  description: z.string().optional().nullable(),
  isActive: z.boolean().default(true),
  defaultAmount: z.string().regex(/^\d+(\.\d{0,2})?$/, "Invalid amount format").optional().nullable(),
  category: z.enum(["Operating", "Capital", "Restricted", "Endowment", "Other"]).optional().nullable(),
});

export const createDonationFundSchema = donationFundSchema;
export const updateDonationFundSchema = donationFundSchema.partial();

// Pledge schemas
export const pledgeSchema = z.object({
  familyId: z.number().min(1, "Family is required"),
  memberId: z.number().optional().nullable(),
  totalAmount: z.string().regex(/^\d+(\.\d{0,2})?$/, "Invalid amount format"),
  amountPaid: z.string().regex(/^\d+(\.\d{0,2})?$/, "Invalid amount format").default("0"),
  frequency: z.enum(["One-time", "Monthly", "Quarterly", "Annual"]).optional().nullable(),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format"),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date format").optional().nullable(),
  fundName: z.string().optional().nullable(),
  status: z.enum(["active", "fulfilled", "cancelled"]).default("active"),
  notes: z.string().optional().nullable(),
});

export const createPledgeSchema = pledgeSchema;
export const updatePledgeSchema = pledgeSchema.partial();

// Query schemas for filtering and searching
export const donationQuerySchema = z.object({
  familyId: z.string().optional(),
  memberId: z.string().optional(),
  fundName: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  minAmount: z.string().optional(),
  maxAmount: z.string().optional(),
  paymentMethod: z.string().optional(),
  tributeType: z.string().optional(),
  acknowledged: z.string().optional(),
  receiptSent: z.string().optional(),
  page: z.string().default("1"),
  limit: z.string().default("20"),
});

export const pledgeQuerySchema = z.object({
  familyId: z.string().optional(),
  memberId: z.string().optional(),
  status: z.string().optional(),
  frequency: z.string().optional(),
  page: z.string().default("1"),
  limit: z.string().default("20"),
});

// Type exports
export type CreateDonation = z.infer<typeof createDonationSchema>;
export type UpdateDonation = z.infer<typeof updateDonationSchema>;
export type CreateDonationFund = z.infer<typeof createDonationFundSchema>;
export type UpdateDonationFund = z.infer<typeof updateDonationFundSchema>;
export type CreatePledge = z.infer<typeof createPledgeSchema>;
export type UpdatePledge = z.infer<typeof updatePledgeSchema>;
export type DonationQuery = z.infer<typeof donationQuerySchema>;
export type PledgeQuery = z.infer<typeof pledgeQuerySchema>;