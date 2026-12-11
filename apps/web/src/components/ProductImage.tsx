/* eslint-disable @next/next/no-img-element -- self-hosted product photos of unknown dimensions */
import type { Product } from "@naveed/shared";
import { HardwareArt } from "./HardwareArt";

/** Product cover photo, falling back to the category HardwareArt drawing when there is none. */
export function ProductImage({
  product,
  src,
  className = "",
  artClassName = "h-28 w-44",
  eager = false,
}: {
  product: Pick<Product, "name" | "category" | "images">;
  src?: string;
  className?: string;
  artClassName?: string;
  eager?: boolean;
}) {
  const image = src ?? product.images?.[0];
  if (!image) return <HardwareArt kind={product.category} className={artClassName} />;
  return (
    <img
      src={image}
      alt={product.name}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      className={`h-full w-full object-contain ${className}`}
    />
  );
}
