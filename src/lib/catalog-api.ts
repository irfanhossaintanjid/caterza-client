export type CatalogMenuItem = {
  _id?: string;
  name: string;
  description?: string;
  category?: string;
};

export type CatalogPackage = {
  _id: string;
  categoryId: string;
  category: string;
  name: string;
  description: string;
  image: string;
  pricePerPerson: number;
  minGuests: number | null;
  menuItems: CatalogMenuItem[];
};

export type CatalogCategory = {
  _id: string;
  name: string;
  description: string;
  image: string;
};

const apiUrl = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/$/, "");

async function getCatalogResource<T>(resource: "packages" | "categories") {
  const response = await fetch(`${apiUrl}/api/${resource}`, { cache: "no-store" });

  if (!response.ok) {
    throw new Error(`Unable to load ${resource} from the Caterza API.`);
  }

  const payload = (await response.json()) as { data?: T[] };
  return payload.data ?? [];
}

export async function fetchCatalog() {
  const [packages, categories] = await Promise.all([
    getCatalogResource<CatalogPackage>("packages"),
    getCatalogResource<CatalogCategory>("categories"),
  ]);

  return { packages, categories };
}
