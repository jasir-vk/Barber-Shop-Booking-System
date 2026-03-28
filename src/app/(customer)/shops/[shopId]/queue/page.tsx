import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Live Queue",
};

export default async function QueuePage({
  params,
}: {
  params: Promise<{ shopId: string }>;
}) {
  const { shopId } = await params;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:px-6">
      <p className="text-muted-foreground">Live queue status coming soon.</p>
      <p className="text-sm text-muted-foreground mt-1">Shop ID: {shopId}</p>
    </div>
  );
}
