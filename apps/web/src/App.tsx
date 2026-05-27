import { apiUrl, supabaseAnonKey, supabaseUrl } from "./lib/env";

export default function App() {
  const apiConfigured = Boolean(apiUrl);
  const supabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

  return (
    <div className="min-h-dvh bg-white text-zinc-900">
      <aside className="fixed inset-y-0 left-0 w-56 bg-zinc-950 text-zinc-100" />
      <main className="pl-56 p-10">
        <h1 className="text-2xl font-semibold tracking-tight">CrisisComs</h1>
        <p className="mt-2 text-sm text-zinc-500">
          Scaffold — set <code className="text-zinc-700">apps/web/.env</code> from{" "}
          <code className="text-zinc-700">.env.example</code> (no URLs in source; all from env).
        </p>
        <ul className="mt-4 list-inside list-disc text-sm text-zinc-600">
          <li>VITE_API_URL: {apiConfigured ? "set" : "missing"}</li>
          <li>Supabase client env: {supabaseConfigured ? "set" : "missing"}</li>
        </ul>
      </main>
    </div>
  );
}
