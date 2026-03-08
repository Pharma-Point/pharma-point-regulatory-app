export type Division = "pharma" | "nutra" | "devices";

export const divisionConfig: Record<Division, {
  label: string;
  productTypes: string[];
  urlPrefix: string;
}> = {
  pharma: {
    label: "Pharmaceuticals",
    productTypes: ["Drug", "Herbal"],
    urlPrefix: "/pharma",
  },
  nutra: {
    label: "Nutraceuticals",
    productTypes: ["Nutraceutical"],
    urlPrefix: "/nutra",
  },
  devices: {
    label: "Medical Devices",
    productTypes: ["Medical Device"],
    urlPrefix: "/devices",
  },
};

export function getProductDivision(productType: string): Division {
  if (productType === "Nutraceutical") return "nutra";
  if (productType === "Medical Device") return "devices";
  return "pharma";
}

export function productMatchesDivision(productType: string, division: Division): boolean {
  return divisionConfig[division].productTypes.includes(productType);
}
