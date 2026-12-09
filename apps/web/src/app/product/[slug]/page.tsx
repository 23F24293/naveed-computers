import { notFound } from "next/navigation";
import { initialSeed } from "@naveed/shared";
import PageShell from "@/components/PageShell";
import ProductDetailClient from "@/components/ProductDetailClient";

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = initialSeed.products.find((p) => p.slug === slug);
  if (!product) notFound();

  const reviews = initialSeed.reviews.filter((r) => r.target === slug && r.status === "APPROVED");
  const related = initialSeed.products.filter((p) => p.category === product.category && p.slug !== slug).slice(0, 4);

  return (
    <PageShell>
      <ProductDetailClient product={product} initialReviews={reviews} related={related} />
    </PageShell>
  );
}
