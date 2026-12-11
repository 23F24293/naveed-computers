import { notFound } from "next/navigation";
import { initialSeed, type Product, type Review } from "@naveed/shared";
import PageShell from "@/components/PageShell";
import ProductDetailClient from "@/components/ProductDetailClient";
import { API_BASE } from "@/lib/api";

async function loadProduct(slug: string): Promise<{ product: Product; reviews: Review[]; related: Product[] } | null> {
  try {
    const res = await fetch(`${API_BASE}/products/${encodeURIComponent(slug)}`, { cache: "no-store" });
    if (res.status === 404) return null;
    if (res.ok) return (await res.json()) as { product: Product; reviews: Review[]; related: Product[] };
  } catch {
    // API offline: fall back to the bundled seed below
  }
  const visible = initialSeed.products.filter((p) => p.status !== "DRAFT");
  const product = visible.find((p) => p.slug === slug);
  if (!product) return null;
  return {
    product,
    reviews: initialSeed.reviews.filter((r) => r.target === slug && r.status === "APPROVED"),
    related: visible.filter((p) => p.category === product.category && p.slug !== slug).slice(0, 4),
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await loadProduct(slug);
  if (!data) notFound();

  return (
    <PageShell>
      <ProductDetailClient product={data.product} initialReviews={data.reviews} related={data.related} />
    </PageShell>
  );
}
