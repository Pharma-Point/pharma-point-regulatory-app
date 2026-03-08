import {
  type User, type InsertUser,
  type Company, type InsertCompany,
  type Product, type InsertProduct,
  type Document, type InsertDocument,
  type Application, type InsertApplication,
  type Renewal, type InsertRenewal,
  type License, type InsertLicense,
  type ActivityLog, type InsertActivityLog,
  users, companies, products, documents, applications, renewals, licenses, activityLogs,
} from "@shared/schema";
import { eq, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle(pool);

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  getCompanies(): Promise<Company[]>;
  getCompany(id: string): Promise<Company | undefined>;
  createCompany(data: InsertCompany): Promise<Company>;
  updateCompany(id: string, data: Partial<InsertCompany>): Promise<Company>;

  getProducts(): Promise<Product[]>;
  getProduct(id: string): Promise<Product | undefined>;
  createProduct(data: InsertProduct): Promise<Product>;
  updateProduct(id: string, data: Partial<InsertProduct>): Promise<Product>;

  getDocuments(): Promise<Document[]>;
  createDocument(data: InsertDocument): Promise<Document>;

  getApplications(): Promise<Application[]>;
  getApplication(id: string): Promise<Application | undefined>;
  createApplication(data: InsertApplication): Promise<Application>;
  updateApplication(id: string, data: Partial<InsertApplication>): Promise<Application>;

  getRenewals(): Promise<Renewal[]>;
  createRenewal(data: InsertRenewal): Promise<Renewal>;

  getLicenses(): Promise<License[]>;
  getLicense(id: string): Promise<License | undefined>;
  createLicense(data: InsertLicense): Promise<License>;
  updateLicense(id: string, data: Partial<InsertLicense>): Promise<License>;

  getActivityLogs(): Promise<ActivityLog[]>;
  createActivityLog(data: InsertActivityLog): Promise<ActivityLog>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string) {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }
  async getUserByUsername(username: string) {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }
  async createUser(data: InsertUser) {
    const [user] = await db.insert(users).values(data).returning();
    return user;
  }

  async getCompanies() {
    return db.select().from(companies);
  }
  async getCompany(id: string) {
    const [company] = await db.select().from(companies).where(eq(companies.id, id));
    return company;
  }
  async createCompany(data: InsertCompany) {
    const [company] = await db.insert(companies).values(data).returning();
    return company;
  }
  async updateCompany(id: string, data: Partial<InsertCompany>) {
    const [company] = await db.update(companies).set(data).where(eq(companies.id, id)).returning();
    return company;
  }

  async getProducts() {
    return db.select().from(products);
  }
  async getProduct(id: string) {
    const [product] = await db.select().from(products).where(eq(products.id, id));
    return product;
  }
  async createProduct(data: InsertProduct) {
    const [product] = await db.insert(products).values(data).returning();
    return product;
  }
  async updateProduct(id: string, data: Partial<InsertProduct>) {
    const [product] = await db.update(products).set(data).where(eq(products.id, id)).returning();
    return product;
  }

  async getDocuments() {
    return db.select().from(documents);
  }
  async createDocument(data: InsertDocument) {
    const [doc] = await db.insert(documents).values(data).returning();
    return doc;
  }

  async getApplications() {
    return db.select().from(applications);
  }
  async getApplication(id: string) {
    const [app] = await db.select().from(applications).where(eq(applications.id, id));
    return app;
  }
  async createApplication(data: InsertApplication) {
    const [app] = await db.insert(applications).values(data).returning();
    return app;
  }
  async updateApplication(id: string, data: Partial<InsertApplication>) {
    const [app] = await db.update(applications).set(data).where(eq(applications.id, id)).returning();
    return app;
  }

  async getRenewals() {
    return db.select().from(renewals);
  }
  async createRenewal(data: InsertRenewal) {
    const [renewal] = await db.insert(renewals).values(data).returning();
    return renewal;
  }

  async getLicenses() {
    return db.select().from(licenses);
  }
  async getLicense(id: string) {
    const [license] = await db.select().from(licenses).where(eq(licenses.id, id));
    return license;
  }
  async createLicense(data: InsertLicense) {
    const [license] = await db.insert(licenses).values(data).returning();
    return license;
  }
  async updateLicense(id: string, data: Partial<InsertLicense>) {
    const [license] = await db.update(licenses).set(data).where(eq(licenses.id, id)).returning();
    return license;
  }

  async getActivityLogs() {
    return db.select().from(activityLogs).orderBy(desc(activityLogs.timestamp));
  }
  async createActivityLog(data: InsertActivityLog) {
    const [log] = await db.insert(activityLogs).values(data).returning();
    return log;
  }
}

export const storage = new DatabaseStorage();
