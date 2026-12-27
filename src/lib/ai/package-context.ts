import { fetchPackages, type CatalogMenuItem, type CatalogPackage } from "@/lib/catalog-api";
import type { ChatMenuItem, ChatRecommendation } from "@/types/chatbot";

const MAX_PACKAGE_PAGES = 10;
const MAX_RECOMMENDATIONS = 4;

type PackageRequirements = {
  guestCount: number | null;
  budget: number | null;
  terms: string[];
};

type PackageContextResult = {
  available: boolean;
  warning?: string;
  recommendations: ChatRecommendation[];
  context: string;
};

function normalizeDigits(value: string) {
  const bengaliDigits = "০১২৩৪৫৬৭৮৯";
  return [...value]
    .map((character) => {
      const index = bengaliDigits.indexOf(character);
      return index >= 0 ? String(index) : character;
    })
    .join("");
}

function parseNumber(value: string | undefined) {
  if (!value) return null;
  const normalized = normalizeDigits(value).replace(/,/g, "");
  const parsed = Number(normalized);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

function extractRequirements(message: string): PackageRequirements {
  const normalized = normalizeDigits(message.toLowerCase());
  const guestMatch = normalized.match(
    /(?:\b|^)(\d[\d,]*)\s*(?:guests?|people|persons?|জন|জনের|জনকে|জনের জন্য)/i,
  );
  const budgetMatch = normalized.match(
    /(?:budget|বাজেট|under|within|maximum|max|৳|bdt|টাকা)\D{0,24}(\d[\d,]*)/i,
  );

  const terms = [
    "wedding",
    "birthday",
    "corporate",
    "family",
    "outdoor",
    "garden",
    "party",
    "বিয়ে",
    "বিবাহ",
    "জন্মদিন",
    "কর্পোরেট",
    "পারিবারিক",
    "আউটডোর",
    "ডেজার্ট",
    "dessert",
    "beverage",
    "vegetarian",
    "ভেজিটেরিয়ান",
    "package",
    "প্যাকেজ",
    "catering",
    "ক্যাটারিং",
    "menu",
    "মেনু",
  ].filter((term) => normalized.includes(term));

  return {
    guestCount: parseNumber(guestMatch?.[1]),
    budget: parseNumber(budgetMatch?.[1]),
    terms,
  };
}

function shouldLoadPackages(message: string) {
  const normalized = normalizeDigits(message.toLowerCase());
  return /package|প্যাকেজ|catering|ক্যাটারিং|wedding|বিয়ে|বিবাহ|birthday|জন্মদিন|corporate|কর্পোরেট|guest|people|জন|budget|বাজেট|price|দাম|খাবার|food|menu|মেনু|dessert|ডেজার্ট|beverage|বেভারেজ/.test(
    normalized,
  );
}

function normalizeMenuItem(item: CatalogMenuItem): ChatMenuItem {
  return {
    name: typeof item.name === "string" ? item.name : "Unnamed menu item",
    description: typeof item.description === "string" ? item.description : "",
    category: typeof item.category === "string" ? item.category : "",
  };
}

function packageSearchText(packageItem: CatalogPackage) {
  return [
    packageItem.name,
    packageItem.category,
    packageItem.description,
    ...packageItem.menuItems.flatMap((item) => [item.name, item.description, item.category]),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

function toRecommendation(
  packageItem: CatalogPackage,
  requirements: PackageRequirements,
): ChatRecommendation {
  const minGuests = packageItem.minGuests;
  const estimatedTotal =
    requirements.guestCount === null ? null : packageItem.pricePerPerson * requirements.guestCount;
  const meetsMinimum =
    requirements.guestCount === null || minGuests === null
      ? null
      : requirements.guestCount >= minGuests;
  const withinBudget =
    estimatedTotal === null || requirements.budget === null
      ? null
      : estimatedTotal <= requirements.budget;

  return {
    id: packageItem._id,
    name: packageItem.name,
    description: packageItem.description,
    image: packageItem.image,
    category: packageItem.category,
    pricePerPerson: packageItem.pricePerPerson,
    minGuests,
    menuItems: packageItem.menuItems.map(normalizeMenuItem),
    guestCount: requirements.guestCount,
    estimatedTotal,
    budget: requirements.budget,
    meetsMinimum,
    withinBudget,
    detailsPath: `/packages/${encodeURIComponent(packageItem._id)}`,
  };
}

function selectRecommendations(packages: CatalogPackage[], requirements: PackageRequirements) {
  return packages
    .map((packageItem) => {
      const searchable = packageSearchText(packageItem);
      let score = 0;

      for (const term of requirements.terms) {
        if (searchable.includes(term)) score += 3;
      }

      if (requirements.guestCount !== null) {
        if (packageItem.minGuests === null || requirements.guestCount >= packageItem.minGuests) score += 2;
        else score -= 1;
      }

      if (requirements.budget !== null && requirements.guestCount !== null) {
        const total = packageItem.pricePerPerson * requirements.guestCount;
        score += total <= requirements.budget ? 3 : -1;
      }

      return { packageItem, score };
    })
    .sort((a, b) => b.score - a.score || a.packageItem.pricePerPerson - b.packageItem.pricePerPerson)
    .slice(0, MAX_RECOMMENDATIONS)
    .map(({ packageItem }) => toRecommendation(packageItem, requirements));
}

async function fetchAllActivePackages() {
  const firstPage = await fetchPackages({ page: 1, limit: 100, sort: "featured" });
  const allPackages = [...firstPage.packages];
  const totalPages = Math.min(firstPage.pagination.totalPages, MAX_PACKAGE_PAGES);

  for (let page = 2; page <= totalPages; page += 1) {
    const result = await fetchPackages({ page, limit: 100, sort: "featured" });
    allPackages.push(...result.packages);
  }

  return allPackages;
}

function formatContext(recommendations: ChatRecommendation[], requirements: PackageRequirements) {
  if (recommendations.length === 0) {
    return "No matching active public package was found in the live catalog. Do not invent a package or price.";
  }

  const requirementSummary = [
    requirements.guestCount === null ? null : `Guest count supplied: ${requirements.guestCount}`,
    requirements.budget === null ? null : `Budget supplied: BDT ${requirements.budget}`,
  ]
    .filter(Boolean)
    .join("; ");

  return [
    requirementSummary ? `Customer inputs: ${requirementSummary}.` : "Customer inputs: no numeric event requirements supplied.",
    "These are active public packages retrieved from the live catalog for this message:",
    ...recommendations.map((packageItem) =>
      [
        `- ${packageItem.name} (ID: ${packageItem.id})`,
        `category=${packageItem.category}`,
        `pricePerPerson=BDT ${packageItem.pricePerPerson}`,
        `minimumGuests=${packageItem.minGuests ?? "not specified"}`,
        `estimatedTotal=${packageItem.estimatedTotal === null ? "not calculated" : `BDT ${packageItem.estimatedTotal}`}`,
        `meetsMinimum=${packageItem.meetsMinimum === null ? "not calculated" : packageItem.meetsMinimum}`,
        `withinBudget=${packageItem.withinBudget === null ? "not calculated" : packageItem.withinBudget}`,
        `menu=${packageItem.menuItems.map((item) => `${item.name}${item.category ? ` [${item.category}]` : ""}`).join(", ") || "none listed"}`,
        `description=${packageItem.description || "not provided"}`,
      ].join("; "),
    ),
    "Use only these verified values. If a requested package is not listed, say it is not currently available in the supplied live data.",
  ].join("\n");
}

export async function buildPackageContext(userMessage: string): Promise<PackageContextResult> {
  if (!shouldLoadPackages(userMessage)) {
    return {
      available: true,
      recommendations: [],
      context: "No package lookup is needed for this message. Answer from the verified website context only.",
    };
  }

  const requirements = extractRequirements(userMessage);

  try {
    const packages = await fetchAllActivePackages();
    const recommendations = selectRecommendations(packages, requirements);

    return {
      available: true,
      recommendations,
      context: formatContext(recommendations, requirements),
    };
  } catch {
    return {
      available: false,
      warning: "Live package data is temporarily unavailable.",
      recommendations: [],
      context: "Live package data could not be loaded for this message. Do not recommend packages or state prices; explain that verified package information is temporarily unavailable.",
    };
  }
}
