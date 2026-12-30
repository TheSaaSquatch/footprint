import { connection } from "next/server";
import { Suspense } from "react";
import { getDb } from "@/db";
import { stackItems } from "@/db/schema";

export default function HomePage() {
  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 px-6 py-24">
      <h1 className="text-3xl font-semibold tracking-tight">Footprint</h1>
      <p className="text-neutral-600 dark:text-neutral-400">
        A template for starting new apps that are built mostly by coding agents.
      </p>
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-medium">From the database</h2>
        <Suspense fallback={<p>Loading…</p>}>
          <StackList />
        </Suspense>
      </section>
    </main>
  );
}

async function StackList() {
  // Read the database for each request, not while building.
  await connection();
  const items = await getDb().select().from(stackItems).orderBy(stackItems.id);

  if (items.length === 0) {
    return <p>Connected. There are no rows yet, so run `pnpm db:seed` to add sample data.</p>;
  }

  return (
    <dl className="divide-y divide-neutral-200 dark:divide-neutral-800">
      {items.map((item) => (
        <div key={item.id} className="flex justify-between gap-4 py-2">
          <dt className="text-neutral-600 dark:text-neutral-400">{item.job}</dt>
          <dd>{item.choice}</dd>
        </div>
      ))}
    </dl>
  );
}
