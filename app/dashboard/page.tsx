export const dynamic = "force-dynamic";

interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  age: number;
  image: string;
}

interface CartProduct {
  id: number;
  title: string;
  price: number;
  quantity: number;
  total: number;
}

interface Cart {
  id: number;
  userId: number;
  total: number;
  discountedTotal: number;
  products: CartProduct[];
}

export default async function DashboardPage() {
  const [usersRes, cartsRes] = await Promise.all([
    fetch("https://dummyjson.com/users?limit=10", { cache: "no-store" }),
    fetch("https://dummyjson.com/carts?limit=10", { cache: "no-store" }),
  ]);

  const [usersData, cartsData] = await Promise.all([
    usersRes.json(),
    cartsRes.json(),
  ]);

  const users: User[] = usersData.users;
  const carts: Cart[] = cartsData.carts;

  const cartsByUser = new Map<number, Cart>(
    carts.map((cart) => [cart.userId, cart])
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">
          Fetched fresh on every request via{" "}
          <span className="font-mono bg-green-100 text-green-700 px-1.5 py-0.5 rounded text-xs">SSR</span>
          {" "}— <code className="text-xs">Promise.all + cache: &apos;no-store&apos;</code>
        </p>
      </div>
      <div className="space-y-4">
        {users.map((user) => {
          const cart = cartsByUser.get(user.id);
          return (
            <div
              key={user.id}
              className="rounded-xl border border-gray-200 bg-white p-5 flex flex-col sm:flex-row gap-4"
            >
              <div className="flex items-center gap-3 sm:w-56 shrink-0">
                <img
                  src={user.image}
                  alt={`${user.firstName} ${user.lastName}`}
                  className="w-12 h-12 rounded-full object-cover bg-gray-100"
                />
                <div>
                  <p className="font-semibold text-sm">
                    {user.firstName} {user.lastName}
                  </p>
                  <p className="text-xs text-gray-600">{user.email}</p>
                  <p className="text-xs text-gray-500">Age {user.age}</p>
                </div>
              </div>
              {cart ? (
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                      Cart #{cart.id} · {cart.products.length} items
                    </p>
                    <div className="text-right">
                      <span className="text-sm font-bold">
                        {cart.discountedTotal.toLocaleString("en-US", { style: "currency", currency: "USD" })}
                      </span>
                      <span className="text-xs text-gray-500 line-through ml-1">
                        {cart.total.toLocaleString("en-US", { style: "currency", currency: "USD" })}
                      </span>
                    </div>
                  </div>
                  <ul className="space-y-1">
                    {cart.products.slice(0, 3).map((p) => (
                      <li key={p.id} className="flex justify-between text-xs text-gray-600">
                        <span className="truncate mr-2">{p.title} ×{p.quantity}</span>
                        <span className="shrink-0">${p.total.toFixed(2)}</span>
                      </li>
                    ))}
                    {cart.products.length > 3 && (
                      <li className="text-xs text-gray-500">
                        +{cart.products.length - 3} more items
                      </li>
                    )}
                  </ul>
                </div>
              ) : (
                <p className="text-sm text-gray-500 italic self-center">No cart found</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
