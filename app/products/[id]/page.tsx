import Link from "next/link";

interface Product {
  id: number;
  title: string;
  description: string;
  price: number;
  category: string;
  rating: number;
  stock: number;
  brand?: string;
  images: string[];
  thumbnail: string;
}

export async function generateStaticParams() {
  const res = await fetch("https://dummyjson.com/products?limit=30", {
    cache: "force-cache",
  });
  const data = await res.json();
  return data.products.map((p: { id: number }) => ({ id: String(p.id) }));
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const res = await fetch(`https://dummyjson.com/products/${id}`, {
    cache: "force-cache",
  });
  const product: Product = await res.json();

  return (
    <div className="space-y-6">
      <Link href="/products" className="text-sm text-blue-600 hover:underline">
        ← Back to Products
      </Link>
      <div className="grid gap-8 md:grid-cols-2">
        <div className="rounded-xl overflow-hidden bg-gray-100 border border-gray-200">
          <img
            src={product.thumbnail}
            alt={product.title}
            className="w-full h-80 object-cover"
          />
        </div>
        <div className="space-y-4">
          <div>
            <span className="text-xs capitalize text-gray-500 font-medium">
              {product.category}
            </span>
            <h1 className="text-2xl font-bold mt-1">{product.title}</h1>
            {product.brand && (
              <p className="text-sm text-gray-600">by {product.brand}</p>
            )}
          </div>
          <p className="text-gray-700 leading-relaxed">{product.description}</p>
          <div className="flex items-center gap-4">
            <span className="text-3xl font-bold">${product.price}</span>
            <div className="flex items-center gap-1 text-sm">
              <span className="text-amber-400">{"★".repeat(Math.round(product.rating))}</span>
              <span className="text-gray-300">{"★".repeat(5 - Math.round(product.rating))}</span>
              <span className="text-gray-600 ml-0.5">{product.rating.toFixed(1)} / 5</span>
            </div>
          </div>
          <p className="text-sm text-gray-500">
            Stock: <span className="font-medium text-gray-800">{product.stock} units</span>
          </p>
          <p className="text-sm text-gray-500">
            Pre-rendered at build time via{" "}
            <span className="font-mono bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded text-xs">SSG</span>
            {" "}— <code className="text-xs">generateStaticParams</code>
          </p>
        </div>
      </div>
    </div>
  );
}
