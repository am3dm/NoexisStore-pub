export const dynamic = "force-dynamic";

import { notFound } from "next/navigation";
import { getProductById } from "@/server/actions";
import ProductDetail from "@/components/ProductDetail";

interface Props {
  params: { id: string };
}

export default async function ProductPage({ params }: Props) {
  const product = await getProductById(params.id);

  if (!product) {
    notFound();
  }

  return <ProductDetail product={product} />;
}
