import { initialSeed, type PrebuiltBuild, type Product, type StoreDatabase } from "@naveed/shared";

export const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export async function fetchStorefront(): Promise<Omit<StoreDatabase, "staff" | "activityLogs" | "customers" | "orders">> {
  try {
    const res = await fetch(`${API_BASE}/storefront`, { cache: "no-store" });
    if (!res.ok) throw new Error("API unavailable");
    return (await res.json()) as Omit<StoreDatabase, "staff" | "activityLogs" | "customers" | "orders">;
  } catch {
    return {
      categories: initialSeed.categories,
      brands: initialSeed.brands,
      products: initialSeed.products.filter((p) => p.status !== "DRAFT"),
      builds: initialSeed.builds,
      discounts: initialSeed.discounts,
      coupons: initialSeed.coupons,
      bundles: initialSeed.bundles,
      reviews: initialSeed.reviews.filter((r) => r.status === "APPROVED"),
      cities: initialSeed.cities,
      homepage: initialSeed.homepage,
      policies: initialSeed.policies,
      settings: initialSeed.settings,
    };
  }
}

export function getSeedProducts(): Product[] {
  return initialSeed.products;
}

export function getSeedBuilds(): PrebuiltBuild[] {
  return initialSeed.builds;
}
