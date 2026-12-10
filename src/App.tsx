import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/solid-query";
import { isServer } from "@solidjs/web";
import { createSignal, Loading, Show } from "solid-js";

const fetchMovies = () => {
  console.log(`queryFn ran on the ${isServer ? "server" : "client"}`);
  return new Promise<string[]>((resolve) => setTimeout(() => resolve(["A New Hope", "Return of the Jedi"]), 1500));
};

function Movies() {
  const query = useQuery(() => ({ queryKey: ["movies"], queryFn: fetchMovies }));
  return (
    <Loading fallback={<p>Loading movies...</p>}>
      <Show when={query.data}>{(movies) => <ol>{movies().map((m) => <li>{m}</li>)}</ol>}</Show>
    </Loading>
  );
}

export function App() {
  // Fresh data from the server must not be fetched again on mount
  const client = new QueryClient({ defaultOptions: { queries: { staleTime: 60_000 } } });
  const [count, setCount] = createSignal(0);
  return (
    <QueryClientProvider client={client}>
      <button onClick={() => setCount((c) => c + 1)}>Counter {count()}</button>
      <Movies />
    </QueryClientProvider>
  );
}
