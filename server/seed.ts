import { storage } from "./storage";

export async function seedDatabase() {
  const existingCompanies = await storage.getCompanies();
  if (existingCompanies.length > 0) return;

  const company1 = await storage.createCompany({
    name: "MedCure Pharmaceuticals Pvt. Ltd.",
    registrationNumber: "DRAP-MFG-2024-0847",
    drapPortalId: "MC-PKR-2024",
    establishmentType: "Manufacturer",
    divisions: ["Drugs", "Nutraceutical"],
    address: "Plot 12-A, Industrial Estate, SITE Area",
    city: "Karachi",
    phone: "+92-21-3456789",
    email: "regulatory@medcure.pk",
    website: "www.medcure.pk",
    status: "active",
  });

  const company2 = await storage.createCompany({
    name: "HealthBridge Medical Devices",
    registrationNumber: "DRAP-IMP-2023-1256",
    drapPortalId: "HB-LHR-2023",
    establishmentType: "Importer",
    divisions: ["Medical Devices"],
    address: "45-B, Gulberg III, Main Boulevard",
    city: "Lahore",
    phone: "+92-42-1234567",
    email: "reg@healthbridge.pk",
    website: "www.healthbridge.pk",
    status: "active",
  });

  const prod1 = await storage.createProduct({
    companyId: company1.id,
    productName: "Paracetamol Plus",
    genericName: "Paracetamol + Caffeine",
    dosageForm: "Tablet",
    strength: "500mg/65mg",
    packSize: "30 Tablets",
    therapeuticCategory: "Analgesic / Antipyretic",
    productType: "Drug",
    drapDivision: "Drugs Division",
    registrationNo: "REG-DRG-2023-04521",
    approvalDate: "2023-03-15",
    expiryDate: "2028-03-14",
    status: "active",
  });

  const prod2 = await storage.createProduct({
    companyId: company1.id,
    productName: "OmegaVita Gold",
    genericName: "Omega-3 Fatty Acids + Vitamin D3",
    dosageForm: "Capsule",
    strength: "1000mg/400IU",
    packSize: "60 Softgel Capsules",
    therapeuticCategory: "Nutritional Supplement",
    productType: "Nutraceutical",
    drapDivision: "Natural Health Products",
    registrationNo: "ENL-NUT-2024-00132",
    approvalDate: "2024-01-20",
    expiryDate: "2026-01-19",
    status: "active",
  });

  const prod3 = await storage.createProduct({
    companyId: company2.id,
    productName: "CardioMonitor Pro X200",
    genericName: "Digital Blood Pressure Monitor",
    dosageForm: "Device",
    strength: "",
    packSize: "1 Unit",
    therapeuticCategory: "Cardiovascular Monitoring",
    productType: "Medical Device",
    drapDivision: "Medical Devices Division",
    registrationNo: "ENL-MD-2024-00089",
    approvalDate: "2024-06-01",
    expiryDate: "2027-05-31",
    status: "active",
  });

  const prod4 = await storage.createProduct({
    companyId: company1.id,
    productName: "Amoxicillin Forte",
    genericName: "Amoxicillin Trihydrate",
    dosageForm: "Suspension",
    strength: "250mg/5ml",
    packSize: "100ml",
    therapeuticCategory: "Antibiotic",
    productType: "Drug",
    drapDivision: "Drugs Division",
    registrationNo: "REG-DRG-2022-03784",
    approvalDate: "2022-08-10",
    expiryDate: "2027-08-09",
    status: "active",
  });

  await storage.createDocument({
    productId: prod1.id,
    companyId: company1.id,
    documentType: "Registration Approval Letter",
    title: "Paracetamol Plus Registration Approval",
    description: "Initial registration approval letter from DRAP for Paracetamol Plus Tablets",
    drapReferenceNo: "DRAP/REG/2023/04521",
    version: 1,
    uploadedAt: "2023-03-15",
    status: "current",
  });

  await storage.createDocument({
    productId: prod1.id,
    companyId: company1.id,
    documentType: "Test Report",
    title: "Stability Study Report - Paracetamol Plus",
    description: "6-month accelerated stability study report",
    drapReferenceNo: "DRAP/STB/2023/1145",
    version: 1,
    uploadedAt: "2023-02-28",
    status: "current",
  });

  await storage.createDocument({
    productId: prod2.id,
    companyId: company1.id,
    documentType: "Label / Artwork",
    title: "OmegaVita Gold Label Design v2",
    description: "Updated packaging label with revised DRAP compliance markings",
    version: 2,
    uploadedAt: "2024-05-10",
    status: "current",
  });

  await storage.createDocument({
    productId: prod3.id,
    companyId: company2.id,
    documentType: "Certificate",
    title: "CE Marking Certificate - CardioMonitor Pro",
    description: "CE certificate for EU market compliance",
    drapReferenceNo: "CE-2024-X200-PK",
    version: 1,
    uploadedAt: "2024-04-15",
    expiryDate: "2027-04-14",
    status: "current",
  });

  await storage.createApplication({
    productId: prod2.id,
    companyId: company1.id,
    applicationType: "renewal",
    title: "OmegaVita Gold Enlistment Renewal",
    description: "Renewal of nutraceutical enlistment expiring Jan 2026",
    drapReferenceNo: "DRAP/RNW/2025/00456",
    stage: "submitted",
    submittedDate: "2025-10-15",
    lastUpdated: "2025-11-20",
    assignedTo: "Dr. Aisha Khan",
    priority: "high",
  });

  await storage.createApplication({
    productId: prod4.id,
    companyId: company1.id,
    applicationType: "variation_minor",
    title: "Amoxicillin Forte - Pack Size Variation",
    description: "Minor variation to add 60ml pack size option",
    drapReferenceNo: "DRAP/VAR/2025/00789",
    stage: "under_review",
    submittedDate: "2025-09-01",
    lastUpdated: "2025-12-05",
    assignedTo: "Mr. Farhan Ahmed",
    priority: "normal",
  });

  await storage.createApplication({
    companyId: company2.id,
    applicationType: "new_registration",
    title: "New Device Enlistment - PulseOx Mini",
    description: "Class B medical device enlistment application for finger pulse oximeter",
    stage: "deficiency_raised",
    submittedDate: "2025-08-20",
    lastUpdated: "2026-01-10",
    assignedTo: "Ms. Sara Malik",
    priority: "high",
    notes: "DRAP raised deficiency regarding biocompatibility test reports",
  });

  await storage.createApplication({
    companyId: company1.id,
    applicationType: "import_permit",
    title: "API Import Permit - Amoxicillin Trihydrate",
    description: "Import permit for active pharmaceutical ingredient from China",
    stage: "approved",
    submittedDate: "2025-07-10",
    lastUpdated: "2025-09-15",
    assignedTo: "Dr. Aisha Khan",
    priority: "normal",
  });

  const today = new Date();
  const in25Days = new Date(today.getTime() + 25 * 86400000).toISOString().split("T")[0];
  const in60Days = new Date(today.getTime() + 60 * 86400000).toISOString().split("T")[0];
  const in150Days = new Date(today.getTime() + 150 * 86400000).toISOString().split("T")[0];
  const expired15 = new Date(today.getTime() - 15 * 86400000).toISOString().split("T")[0];
  const in400Days = new Date(today.getTime() + 400 * 86400000).toISOString().split("T")[0];

  await storage.createRenewal({
    companyId: company1.id,
    productId: prod2.id,
    renewalType: "enlistment",
    itemName: "OmegaVita Gold Enlistment",
    currentExpiryDate: in25Days,
    renewalStatus: "submitted",
  });

  await storage.createRenewal({
    companyId: company1.id,
    renewalType: "establishment_license",
    itemName: "MedCure Manufacturing License",
    currentExpiryDate: in60Days,
    renewalStatus: "pending",
  });

  await storage.createRenewal({
    companyId: company2.id,
    renewalType: "import_license",
    itemName: "HealthBridge Import License",
    currentExpiryDate: expired15,
    renewalStatus: "expired",
  });

  await storage.createRenewal({
    companyId: company2.id,
    renewalType: "iso_certification",
    itemName: "ISO 13485 Certification",
    currentExpiryDate: in150Days,
    renewalStatus: "pending",
  });

  await storage.createRenewal({
    companyId: company1.id,
    productId: prod1.id,
    renewalType: "product_registration",
    itemName: "Paracetamol Plus Registration",
    currentExpiryDate: in400Days,
    renewalStatus: "pending",
  });

  await storage.createLicense({
    companyId: company1.id,
    licenseType: "Manufacturing License",
    licenseNumber: "ML-SND-2023-0456",
    issuedDate: "2023-06-01",
    expiryDate: in60Days,
    issuingAuthority: "DRAP",
    status: "active",
  });

  await storage.createLicense({
    companyId: company1.id,
    licenseType: "Establishment License",
    licenseNumber: "EL-KHI-2022-0234",
    issuedDate: "2022-01-15",
    expiryDate: "2027-01-14",
    issuingAuthority: "DRAP",
    status: "active",
  });

  await storage.createLicense({
    companyId: company2.id,
    licenseType: "Import License",
    licenseNumber: "IL-LHR-2023-0789",
    issuedDate: "2023-09-01",
    expiryDate: expired15,
    issuingAuthority: "DRAP",
    status: "expired",
  });

  await storage.createLicense({
    companyId: company2.id,
    licenseType: "ISO 13485",
    licenseNumber: "ISO-13485-2024-HB",
    issuedDate: "2024-03-01",
    expiryDate: in150Days,
    issuingAuthority: "TUV SUD",
    status: "active",
  });

  await storage.createLicense({
    companyId: company1.id,
    licenseType: "GMP Certificate",
    licenseNumber: "GMP-MC-2024-0112",
    issuedDate: "2024-02-01",
    expiryDate: "2027-01-31",
    issuingAuthority: "DRAP",
    status: "active",
  });

  console.log("Database seeded successfully");
}
