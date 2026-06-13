# REFLECTION.md

## 1. Folder Tree — Static vs Dynamic Route Labels

```
app/
├── layout.tsx                    # Root layout — global navbar (Server Component)
├── page.tsx                      # Home — static (prerendered)
│
├── products/
│   ├── page.tsx                  # [STATIC] SSG — fetched at build time
│   ├── loading.tsx               # Suspense fallback for products list
│   └── [id]/
│       └── page.tsx              # [STATIC] SSG — pre-rendered via generateStaticParams
│
├── dashboard/
│   ├── page.tsx                  # [DYNAMIC] SSR — re-rendered on every request
│   └── loading.tsx               # Suspense fallback for dashboard
│
├── posts/
│   ├── page.tsx                  # [STATIC+REVALIDATE] ISR — stale-while-revalidate 60 s
│   └── loading.tsx               # Suspense fallback for posts
│
└── todos/
    ├── page.tsx                  # Shell — thin Server Component wrapper
    └── TodoList.tsx              # [CLIENT] CSR — 'use client', useEffect, useState
```

---

## 2. Rendering Strategy Matrix

| Route | Strategy | Justification |
|---|---|---|
| `/` | Static (prerendered) | Pure UI with no data dependencies; renders once at build time. |
| `/products` | **SSG** | Product catalog rarely changes. `cache: 'force-cache'` on fetch tells Next.js 16 to cache the response indefinitely at build time, producing a static HTML page. No per-request cost. |
| `/products/[id]` | **SSG** | `generateStaticParams` pre-renders every product detail page at build time. Each page uses `cache: 'force-cache'` so the individual product fetch is also cached. New product IDs not in the list will be generated on first visit (on-demand ISR). |
| `/dashboard` | **SSR** | User and cart data must be fresh on every visit (live inventory / personalisation). `export const dynamic = 'force-dynamic'` + `cache: 'no-store'` opts the entire route out of any caching layer, so Next.js re-renders the page on the server for every incoming request. |
| `/posts` | **ISR** | Posts change occasionally but do not require second-level freshness. `export const revalidate = 60` combined with `next: { revalidate: 60 }` on the fetch request means the cached HTML is served instantly and regenerated in the background at most once per 60 seconds (stale-while-revalidate). |
| `/todos` | **CSR** | Todos are interactive (filter state) and are a good fit for client-side rendering. The `TodoList` component uses `'use client'`, `useEffect`, and `useState`—APIs that only exist in the browser. The parent `page.tsx` is a thin Server Component that renders the static shell and imports `TodoList`. |

---

## 3. Caching Configuration & How `Promise.all` Prevents Waterfalls

### Where caching is configured

| File | Config | Effect |
|---|---|---|
| `app/products/page.tsx` | `fetch(..., { cache: 'force-cache' })` | Permanently cached at build time (SSG). |
| `app/products/[id]/page.tsx` | `fetch(..., { cache: 'force-cache' })` | Same — each product detail page is statically cached. |
| `app/dashboard/page.tsx` | `export const dynamic = 'force-dynamic'` + `cache: 'no-store'` | Route is fully dynamic; every request triggers a fresh server render and fresh fetches. |
| `app/posts/page.tsx` | `export const revalidate = 60` + `next: { revalidate: 60 }` | ISR: cached response served immediately; background revalidation after 60 s. |
| `app/todos/TodoList.tsx` | No server-side config — plain `fetch()` in `useEffect` | Fetched entirely in the browser on mount; no server caching involved. |

> **Note on Next.js 16:** Unlike Next.js 13–15, `fetch` is **not** cached by default in v16. SSG routes must explicitly pass `{ cache: 'force-cache' }`. SSR routes can simply omit the option (already uncached) or add `cache: 'no-store'` for clarity.

### How `Promise.all` eliminates the waterfall on `/dashboard`

A naive implementation would `await` each fetch sequentially:

```ts
// ❌ Waterfall — users fetch blocks the carts fetch
const usersRes = await fetch('.../users')
const cartsRes = await fetch('.../carts')   // starts only after users resolves
```

Total latency = `T(users) + T(carts)`.

With `Promise.all`, both requests are **initiated concurrently** before either is awaited:

```ts
// ✅ Parallel — both requests fire at the same time
const [usersRes, cartsRes] = await Promise.all([
  fetch('.../users', { cache: 'no-store' }),
  fetch('.../carts', { cache: 'no-store' }),
])
```

Total latency = `max(T(users), T(carts))` — the slower request sets the ceiling, and neither blocks the other.

---

## 4. Client Component: `TodoList.tsx` — Why It Must Be on the Client

`app/todos/TodoList.tsx` carries the `'use client'` directive because it relies on:

| API used | Why it requires the client |
|---|---|
| `useState<Todo[]>` | React state only exists in the browser's JS runtime; Server Components have no persistent state between renders. |
| `useState<Filter>` | Same — filter selection is interactive UI state driven by user clicks. |
| `useEffect` | Runs after the browser paints the DOM. There is no concept of "after mount" on the server. |
| `fetch(...)` inside `useEffect` | The data fetch happens in the browser, not at build/request time, to keep the component fully interactive. |
| `onClick` handlers on `<button>` | Event listeners can only be attached in the browser; the server emits static HTML with no JS event loop. |

A Server Component cannot hold ephemeral state, cannot respond to user interactions, and cannot defer work to "after first paint." All three requirements apply here — therefore this component **must** be a Client Component. The parent `app/todos/page.tsx` is kept as a Server Component to provide the static page shell (title, description badge) without sending unnecessary JS to the browser.
