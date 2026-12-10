# solid-query v6: a pending query is not serialized into the shell

Minimal reproduction for `@tanstack/solid-query` 6.0.0-rc.6 with streaming SSR.

```sh
pnpm install
pnpm dev
```

Open http://localhost:3000 and keep the browser console open.

## What happens

The page streams a query that takes 1.5 s. The client entry is an `async` module script in `<head>`, so it runs before the stream ends, as with Vike's `injectScriptsAt: "HTML_STREAM"`.

- http://localhost:3000: the console logs `queryFn ran on the client` and a hydration key miss. When the list streams in, the `Loading movies...` fallback shows again, then the list is rendered again on the client.
- http://localhost:3000/?late: the entry runs after the stream ends. The list hydrates, and the client doesn't run `queryFn`.

## Cause

`serializeCacheOnServer` (`QueryClientProvider.tsx`) writes a fetching query to the hydration registry from its `fetch` cache event, through `query.promise`. query-core 5.107.1 dispatches that event (`query.ts:844`) before it creates the retryer that `query.promise` reads (`query.ts:848`, getter at `query.ts:343`). So `query.promise` is `undefined`, the early `if (!promise) return` runs, and the `sq:<queryHash>` entry is only written after the query succeeds, in a later chunk.

The early client entry finds no entry with `takeHydrationValue` and fetches again. When that fetch settles, the server's content is replaced.

## Fix

```ts
const promise = (query.promise ??
  Promise.resolve().then(() => query.promise)) as Promise<unknown>
```

and remove `if (!promise) return`. With this change applied to the RC build, http://localhost:3000 hydrates like `?late`: no client fetch, no fallback.
