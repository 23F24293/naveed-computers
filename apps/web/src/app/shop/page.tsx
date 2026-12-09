import PageShell from "@/components/PageShell";
import ShopCatalog from "@/components/ShopCatalog";

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ brand?: string }>;
}) {
  const sp = await searchParams;
  return (
    <PageShell>
      <ShopCatalog initialBrand={sp.brand ?? ""} />
    </PageShell>
  );
}
