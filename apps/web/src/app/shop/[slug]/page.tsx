import { notFound } from "next/navigation";
import { initialSeed, type CategorySlug } from "@naveed/shared";
import PageShell from "@/components/PageShell";
import ShopCatalog from "@/components/ShopCatalog";

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const exists = initialSeed.categories.some((c) => c.slug === slug);
  if (!exists) notFound();

  return (
    <PageShell>
      <ShopCatalog initialCategory={slug as CategorySlug} />
    </PageShell>
  );
}
