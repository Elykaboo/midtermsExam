import Link from "next/link";

const sections = [
  {
    href: "/products",
    title: "Products",
    description: "Browse all products — pre-rendered at build time (SSG).",
    badge: "SSG",
    color: "bg-blue-50 border-blue-200",
    badgeColor: "bg-blue-600 text-white",
  },
  {
    href: "/dashboard",
    title: "Dashboard",
    description: "Users and their carts fetched fresh on every request (SSR).",
    badge: "SSR",
    color: "bg-green-50 border-green-200",
    badgeColor: "bg-green-600 text-white",
  },
  {
    href: "/posts",
    title: "Posts Feed",
    description: "Posts revalidated every 60 seconds in the background (ISR).",
    badge: "ISR",
    color: "bg-amber-50 border-amber-200",
    badgeColor: "bg-amber-500 text-white",
  },
  {
    href: "/todos",
    title: "Todos",
    description: "Fetched in the browser with useEffect, filterable (CSR).",
    badge: "CSR",
    color: "bg-purple-50 border-purple-200",
    badgeColor: "bg-purple-600 text-white",
  },
];

export default function HomePage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">E-Commerce Dashboard</h1>
        <p className="mt-2 text-gray-500 text-lg">
          A Next.js 16 App Router demo showcasing SSG, SSR, ISR, and CSR rendering strategies.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {sections.map(({ href, title, description, badge, color, badgeColor }) => (
          <Link
            key={href}
            href={href}
            className={`block rounded-xl border p-6 transition-shadow hover:shadow-md ${color}`}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-semibold text-lg">{title}</h2>
                <p className="mt-1 text-sm text-gray-600">{description}</p>
              </div>
              <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold ${badgeColor}`}>
                {badge}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
