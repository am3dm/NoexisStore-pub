import ProductGrid from "@/components/ProductGrid";
import { getProducts, getCategories } from "@/server/actions";

export default async function Home() {
  const [products, categories] = await Promise.all([
    getProducts(),
    getCategories(),
  ]);

  return (
    <div className="min-h-screen">
      <section className="mx-auto max-w-7xl px-6 pb-6 pt-16 text-center">
        <h1 className="text-5xl font-bold tracking-tight text-foreground sm:text-6xl">
          Welcome to{" "}
          <span className="text-primary">Tulsa</span>
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-lg text-foreground/50">
          A modern shopping experience, built with care. Discover premium products at great prices.
        </p>
      </section>

      <ProductGrid
        initialProducts={products as unknown as React.ComponentProps<typeof ProductGrid>["initialProducts"]}
        initialCategories={categories as unknown as React.ComponentProps<typeof ProductGrid>["initialCategories"]}
      />
    </div>
  );
}
