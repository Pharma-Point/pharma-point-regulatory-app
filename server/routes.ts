import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import {
  insertCompanySchema, insertProductSchema, insertDocumentSchema,
  insertApplicationSchema, insertRenewalSchema, insertLicenseSchema,
} from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.get("/api/companies", async (_req, res) => {
    const companies = await storage.getCompanies();
    res.json(companies);
  });

  app.post("/api/companies", async (req, res) => {
    const parsed = insertCompanySchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: parsed.error.message });
    const company = await storage.createCompany(parsed.data);
    await storage.createActivityLog({
      action: "created", entityType: "company", entityId: company.id,
      details: `Company "${company.name}" created`,
      timestamp: new Date().toISOString(),
    });
    res.json(company);
  });

  app.patch("/api/companies/:id", async (req, res) => {
    const parsed = insertCompanySchema.partial().safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: parsed.error.message });
    const existing = await storage.getCompany(req.params.id);
    if (!existing) return res.status(404).json({ message: "Not found" });
    const company = await storage.updateCompany(req.params.id, parsed.data);
    await storage.createActivityLog({
      action: "updated", entityType: "company", entityId: company.id,
      details: `Company "${company.name}" updated`,
      timestamp: new Date().toISOString(),
    });
    res.json(company);
  });

  app.get("/api/products", async (_req, res) => {
    const products = await storage.getProducts();
    res.json(products);
  });

  app.post("/api/products", async (req, res) => {
    const parsed = insertProductSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: parsed.error.message });
    const product = await storage.createProduct(parsed.data);
    await storage.createActivityLog({
      action: "created", entityType: "product", entityId: product.id,
      details: `Product "${product.productName}" created`,
      timestamp: new Date().toISOString(),
    });
    res.json(product);
  });

  app.patch("/api/products/:id", async (req, res) => {
    const parsed = insertProductSchema.partial().safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: parsed.error.message });
    const existing = await storage.getProduct(req.params.id);
    if (!existing) return res.status(404).json({ message: "Not found" });
    const product = await storage.updateProduct(req.params.id, parsed.data);
    await storage.createActivityLog({
      action: "updated", entityType: "product", entityId: product.id,
      details: `Product "${product.productName}" updated`,
      timestamp: new Date().toISOString(),
    });
    res.json(product);
  });

  app.get("/api/documents", async (_req, res) => {
    const docs = await storage.getDocuments();
    res.json(docs);
  });

  app.post("/api/documents", async (req, res) => {
    const parsed = insertDocumentSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: parsed.error.message });
    const doc = await storage.createDocument(parsed.data);
    await storage.createActivityLog({
      action: "created", entityType: "document", entityId: doc.id,
      details: `Document "${doc.title}" added`,
      timestamp: new Date().toISOString(),
    });
    res.json(doc);
  });

  app.get("/api/applications", async (_req, res) => {
    const apps = await storage.getApplications();
    res.json(apps);
  });

  app.post("/api/applications", async (req, res) => {
    const parsed = insertApplicationSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: parsed.error.message });
    const application = await storage.createApplication(parsed.data);
    await storage.createActivityLog({
      action: "created", entityType: "application", entityId: application.id,
      details: `Application "${application.title}" created`,
      timestamp: new Date().toISOString(),
    });
    res.json(application);
  });

  app.patch("/api/applications/:id", async (req, res) => {
    const parsed = insertApplicationSchema.partial().safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: parsed.error.message });
    const existing = await storage.getApplication(req.params.id);
    if (!existing) return res.status(404).json({ message: "Not found" });
    const application = await storage.updateApplication(req.params.id, parsed.data);
    await storage.createActivityLog({
      action: "updated", entityType: "application", entityId: application.id,
      details: `Application "${application.title}" updated to "${parsed.data.stage || application.stage}"`,
      timestamp: new Date().toISOString(),
    });
    res.json(application);
  });

  app.get("/api/renewals", async (_req, res) => {
    const renewals = await storage.getRenewals();
    res.json(renewals);
  });

  app.post("/api/renewals", async (req, res) => {
    const parsed = insertRenewalSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: parsed.error.message });
    const renewal = await storage.createRenewal(parsed.data);
    await storage.createActivityLog({
      action: "created", entityType: "renewal", entityId: renewal.id,
      details: `Renewal tracking for "${renewal.itemName}" added`,
      timestamp: new Date().toISOString(),
    });
    res.json(renewal);
  });

  app.get("/api/licenses", async (_req, res) => {
    const licenses = await storage.getLicenses();
    res.json(licenses);
  });

  app.post("/api/licenses", async (req, res) => {
    const parsed = insertLicenseSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: parsed.error.message });
    const license = await storage.createLicense(parsed.data);
    await storage.createActivityLog({
      action: "created", entityType: "license", entityId: license.id,
      details: `License "${license.licenseType}" added`,
      timestamp: new Date().toISOString(),
    });
    res.json(license);
  });

  app.patch("/api/licenses/:id", async (req, res) => {
    const parsed = insertLicenseSchema.partial().safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: parsed.error.message });
    const existing = await storage.getLicense(req.params.id);
    if (!existing) return res.status(404).json({ message: "Not found" });
    const license = await storage.updateLicense(req.params.id, parsed.data);
    await storage.createActivityLog({
      action: "updated", entityType: "license", entityId: license.id,
      details: `License "${license.licenseType}" updated`,
      timestamp: new Date().toISOString(),
    });
    res.json(license);
  });

  app.get("/api/activity-logs", async (_req, res) => {
    const logs = await storage.getActivityLogs();
    res.json(logs);
  });

  return httpServer;
}
