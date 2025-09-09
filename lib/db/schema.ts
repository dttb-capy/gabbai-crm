import { pgTable, serial, text, timestamp, integer, boolean, varchar, date, jsonb, primaryKey } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// ============================================
// AUTH TABLES
// ============================================

// Users table - For authentication
export const users = pgTable('users', {
  id: text('id').primaryKey(), // Will use cuid() or uuid()
  email: text('email').notNull().unique(),
  emailVerified: timestamp('email_verified'),
  name: text('name'),
  password: text('password'), // Hashed password for credentials auth
  role: text('role').default('user').notNull(), // 'admin', 'staff', 'user'
  synagogueId: integer('synagogue_id'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// NextAuth accounts table (for OAuth providers if needed)
export const accounts = pgTable('accounts', {
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  type: text('type').notNull(),
  provider: text('provider').notNull(),
  providerAccountId: text('provider_account_id').notNull(),
  refresh_token: text('refresh_token'),
  access_token: text('access_token'),
  expires_at: integer('expires_at'),
  token_type: text('token_type'),
  scope: text('scope'),
  id_token: text('id_token'),
  session_state: text('session_state'),
}, (account) => ({
  pk: primaryKey({ columns: [account.provider, account.providerAccountId] }),
}));

// Sessions table
export const sessions = pgTable('sessions', {
  sessionToken: text('session_token').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  expires: timestamp('expires').notNull(),
});

// Email verification tokens
export const verificationTokens = pgTable('verification_tokens', {
  identifier: text('identifier').notNull(),
  token: text('token').notNull(),
  expires: timestamp('expires').notNull(),
}, (token) => ({
  pk: primaryKey({ columns: [token.identifier, token.token] }),
}));

// Password reset tokens
export const passwordResetTokens = pgTable('password_reset_tokens', {
  id: serial('id').primaryKey(),
  token: text('token').notNull().unique(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  expires: timestamp('expires').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// ============================================
// BUSINESS TABLES
// ============================================

// Families table - Core entity
export const families = pgTable('families', {
  id: serial('id').primaryKey(),
  familyName: text('family_name').notNull(),
  addressLine1: text('address_line1'),
  addressLine2: text('address_line2'),
  city: text('city'),
  state: varchar('state', { length: 2 }),
  zipCode: varchar('zip_code', { length: 10 }),
  country: text('country').default('USA'),
  homePhone: varchar('home_phone', { length: 20 }),
  email: text('email'),
  status: text('status').default('active').notNull(), // active, inactive, prospective
  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Members table - Individuals within families
export const members = pgTable('members', {
  id: serial('id').primaryKey(),
  familyId: integer('family_id').references(() => families.id).notNull(),
  firstName: text('first_name').notNull(),
  lastName: text('last_name').notNull(),
  hebrewFirstName: text('hebrew_first_name'),
  hebrewLastName: text('hebrew_last_name'),
  birthDate: date('birth_date'),
  email: text('email'),
  mobilePhone: varchar('mobile_phone', { length: 20 }),
  gender: text('gender'), // male, female, other
  memberType: text('member_type').default('adult'), // adult, child
  relationshipToHead: text('relationship_to_head'), // head, spouse, child, other
  isDeceased: boolean('is_deceased').default(false),
  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Relations
export const familiesRelations = relations(families, ({ many }) => ({
  members: many(members),
}));

export const membersRelations = relations(members, ({ one }) => ({
  family: one(families, {
    fields: [members.familyId],
    references: [families.id],
  }),
}));

// ============================================
// YAHRZEIT TABLES
// ============================================

// Yahrzeits table - Memorial anniversaries
export const yahrzeits = pgTable('yahrzeits', {
  id: serial('id').primaryKey(),
  familyId: integer('family_id').references(() => families.id).notNull(),
  memberId: integer('member_id').references(() => members.id), // Optional link to family member
  deceasedName: text('deceased_name').notNull(),
  deceasedHebrewName: text('deceased_hebrew_name'),
  deathDateEnglish: date('death_date_english').notNull(),
  deathDateHebrew: text('death_date_hebrew').notNull(), // Store as text (e.g., "15 Kislev 5784")
  nextObservance: date('next_observance').notNull(), // Next yahrzeit date in Gregorian
  relationship: text('relationship'), // Father, Mother, Spouse, etc.
  plaqueLocation: text('plaque_location'), // Memorial plaque location
  notes: text('notes'),
  notificationEnabled: boolean('notification_enabled').default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Relations for yahrzeits
export const yahrzeitsRelations = relations(yahrzeits, ({ one }) => ({
  family: one(families, {
    fields: [yahrzeits.familyId],
    references: [families.id],
  }),
  member: one(members, {
    fields: [yahrzeits.memberId],
    references: [members.id],
  }),
}));

// ============================================
// DONATIONS TABLES
// ============================================

// Donations table - Financial contributions
export const donations = pgTable('donations', {
  id: serial('id').primaryKey(),
  familyId: integer('family_id').references(() => families.id).notNull(),
  memberId: integer('member_id').references(() => members.id), // Optional specific member
  amount: text('amount').notNull(), // Store as text to avoid precision issues, handle as decimal
  donationDate: date('donation_date').notNull(),
  fundName: text('fund_name'), // General Fund, Building Fund, Torah Fund, etc.
  paymentMethod: text('payment_method'), // Cash, Check, Credit Card, ACH, Online
  checkNumber: text('check_number'),
  tributeType: text('tribute_type'), // In Memory Of, In Honor Of, Speedy Recovery
  honoreeName: text('honoree_name'), // Person being honored/remembered
  tributeMessage: text('tribute_message'),
  acknowledged: boolean('acknowledged').default(false),
  acknowledgmentDate: date('acknowledgment_date'),
  taxDeductible: boolean('tax_deductible').default(true),
  receiptSent: boolean('receipt_sent').default(false),
  receiptSentDate: date('receipt_sent_date'),
  notes: text('notes'),
  quickbooksId: text('quickbooks_id'), // For QB sync
  stripePaymentId: text('stripe_payment_id'), // For Stripe payments
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Donation funds table - Define available funds
export const donationFunds = pgTable('donation_funds', {
  id: serial('id').primaryKey(),
  fundName: text('fund_name').notNull().unique(),
  description: text('description'),
  isActive: boolean('is_active').default(true),
  defaultAmount: text('default_amount'), // Suggested donation amount
  category: text('category'), // Operating, Capital, Restricted, etc.
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Pledges table - Future donation commitments
export const pledges = pgTable('pledges', {
  id: serial('id').primaryKey(),
  familyId: integer('family_id').references(() => families.id).notNull(),
  memberId: integer('member_id').references(() => members.id),
  totalAmount: text('total_amount').notNull(),
  amountPaid: text('amount_paid').default('0').notNull(),
  frequency: text('frequency'), // One-time, Monthly, Quarterly, Annual
  startDate: date('start_date').notNull(),
  endDate: date('end_date'),
  fundName: text('fund_name'),
  status: text('status').default('active'), // active, fulfilled, cancelled
  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Relations for donations
export const donationsRelations = relations(donations, ({ one }) => ({
  family: one(families, {
    fields: [donations.familyId],
    references: [families.id],
  }),
  member: one(members, {
    fields: [donations.memberId],
    references: [members.id],
  }),
}));

// Relations for pledges
export const pledgesRelations = relations(pledges, ({ one }) => ({
  family: one(families, {
    fields: [pledges.familyId],
    references: [families.id],
  }),
  member: one(members, {
    fields: [pledges.memberId],
    references: [members.id],
  }),
}));

// Type exports for TypeScript
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Family = typeof families.$inferSelect;
export type NewFamily = typeof families.$inferInsert;
export type Member = typeof members.$inferSelect;
export type NewMember = typeof members.$inferInsert;
export type Yahrzeit = typeof yahrzeits.$inferSelect;
export type NewYahrzeit = typeof yahrzeits.$inferInsert;
export type Donation = typeof donations.$inferSelect;
export type NewDonation = typeof donations.$inferInsert;
export type DonationFund = typeof donationFunds.$inferSelect;
export type NewDonationFund = typeof donationFunds.$inferInsert;
export type Pledge = typeof pledges.$inferSelect;
export type NewPledge = typeof pledges.$inferInsert;