import Link from "next/link";

interface Product {
  id: number;
  title: string;
  price: number;
  category: string;
  thumbnail: string;
  rating: number;
}

export default async function ProductsPage() {
  const res = await fetch("https://dummyjson.com/products?limit=30", {
    cache: "force-cache",
  });
  const data = await res.json();
  const products: Product[] = data.products;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Products</h1>
        <p className="text-sm text-gray-500 mt-1">
          Rendered at build time via{" "}
          <span className="font-mono bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded text-xs">SSG</span>
          {" "}— <code className="text-xs">cache: &apos;force-cache&apos;</code>
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((product) => (
          <Link
            key={product.id}
            href={`/products/${product.id}`}
            className="group rounded-xl border border-gray-200 bg-white p-4 hover:shadow-md transition-shadow"
          >
            <img
              src={product.thumbnail}
              alt={product.title}
              className="w-full h-40 object-cover rounded-lg mb-3 bg-gray-100"
            />
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-semibold text-sm leading-snug group-hover:text-blue-600 transition-colors line-clamp-2">
                  {product.title}
                </h2>
                <p className="text-xs text-gray-500 mt-0.5 capitalize">{product.category}</p>
              </div>
              <span className="shrink-0 font-bold text-sm text-gray-900">
                ${product.price}
              </span>
            </div>
            <div className="mt-2 flex items-center gap-1 text-xs">
              <span className="text-amber-400">{"★".repeat(Math.round(product.rating))}</span>
              <span className="text-gray-300">{"★".repeat(5 - Math.round(product.rating))}</span>
              <span className="text-gray-600 ml-0.5">{product.rating.toFixed(1)}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
