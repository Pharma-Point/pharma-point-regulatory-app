import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, date, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  fullName: text("full_name").notNull(),
  role: text("role").notNull().default("regulatory_officer"),
  email: text("email"),
});

export const insertUserSchema = createInsertSchema(users).omit({ id: true });
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export const companies = pgTable("companies", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  registrationNumber: text("registration_number"),
  drapPortalId: text("drap_portal_id"),
  establishmentType: text("establishment_type").notNull(),
  divisions: text("divisions").array().notNull().default(sql`ARRAY[]::text[]`),
  address: text("address"),
  city: text("city"),
  phone: text("phone"),
  email: text("email"),
  website: text("website"),
  status: text("status").notNull().default("active"),
});

export const insertCompanySchema = createInsertSchema(companies).omit({ id: true });
export type InsertCompany = z.infer<typeof insertCompanySchema>;
export type Company = typeof companies.$inferSelect;

export const products = pgTable("products", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  companyId: varchar("company_id").notNull(),
  productName: text("product_name").notNull(),
  genericName: text("generic_name"),
  dosageForm: text("dosage_form"),
  strength: text("strength"),
  packSize: text("pack_size"),
  therapeuticCategory: text("therapeutic_category"),
  productType: text("product_type").notNull(),
  drapDivision: text("drap_division"),
  registrationNo: text("registration_no"),
  approvalDate: text("approval_date"),
  expiryDate: text("expiry_date"),
  status: text("status").notNull().default("active"),
});

export const insertProductSchema = createInsertSchema(products).omit({ id: true });
export type InsertProduct = z.infer<typeof insertProductSchema>;
export type Product = typeof products.$inferSelect;

export const documents = pgTable("documents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  productId: varchar("product_id").notNull(),
  companyId: varchar("company_id").notNull(),
  documentType: text("document_type").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  fileName: text("file_name"),
  fileSize: text("file_size"),
  version: integer("version").notNull().default(1),
  drapReferenceNo: text("drap_reference_no"),
  tags: text("tags").array().default(sql`ARRAY[]::text[]`),
  expiryDate: text("expiry_date"),
  uploadedBy: text("uploaded_by"),
  uploadedAt: text("uploaded_at"),
  status: text("status").notNull().default("current"),
});

export const insertDocumentSchema = createInsertSchema(documents).omit({ id: true });
export type InsertDocument = z.infer<typeof insertDocumentSchema>;
export type Document = typeof documents.$inferSelect;

export const applications = pgTable("applications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  productId: varchar("product_id"),
  companyId: varchar("company_id").notNull(),
  applicationType: text("application_type").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  drapReferenceNo: text("drap_reference_no"),
  stage: text("stage").notNull().default("draft"),
  submittedDate: text("submitted_date"),
  lastUpdated: text("last_updated"),
  assignedTo: text("assigned_to"),
  priority: text("priority").notNull().default("normal"),
  notes: text("notes"),
});

export const insertApplicationSchema = createInsertSchema(applications).omit({ id: true });
export type InsertApplication = z.infer<typeof insertApplicationSchema>;
export type Application = typeof applications.$inferSelect;

export const renewals = pgTable("renewals", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  companyId: varchar("company_id").notNull(),
  productId: varchar("product_id"),
  licenseId: varchar("license_id"),
  renewalType: text("renewal_type").notNull(),
  itemName: text("item_name").notNull(),
  currentExpiryDate: text("current_expiry_date").notNull(),
  renewalStatus: text("renewal_status").notNull().default("pending"),
  submittedDate: text("submitted_date"),
  approvedDate: text("approved_date"),
  newExpiryDate: text("new_expiry_date"),
  notes: text("notes"),
});

export const insertRenewalSchema = createInsertSchema(renewals).omit({ id: true });
export type InsertRenewal = z.infer<typeof insertRenewalSchema>;
export type Renewal = typeof renewals.$inferSelect;

export const licenses = pgTable("licenses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  companyId: varchar("company_id").notNull(),
  licenseType: text("license_type").notNull(),
  licenseNumber: text("license_number"),
  issuedDate: text("issued_date"),
  expiryDate: text("expiry_date"),
  issuingAuthority: text("issuing_authority"),
  status: text("status").notNull().default("active"),
  linkedProducts: text("linked_products").array().default(sql`ARRAY[]::text[]`),
  notes: text("notes"),
});

export const insertLicenseSchema = createInsertSchema(licenses).omit({ id: true });
export type InsertLicense = z.infer<typeof insertLicenseSchema>;
export type License = typeof licenses.$inferSelect;

export const activityLogs = pgTable("activity_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id"),
  action: text("action").notNull(),
  entityType: text("entity_type").notNull(),
  entityId: varchar("entity_id"),
  details: text("details"),
  timestamp: text("timestamp").notNull(),
});

export const insertActivityLogSchema = createInsertSchema(activityLogs).omit({ id: true });
export type InsertActivityLog = z.infer<typeof insertActivityLogSchema>;
export type ActivityLog = typeof activityLogs.$inferSelect;
