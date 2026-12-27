export default async function UserOrderDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <section className="space-y-3">
      <h2 className="text-2xl font-bold text-foreground">Order Details</h2>
      <p className="text-sm text-muted-foreground">
        Details for order {id} will appear here soon.
      </p>
    </section>
  );
}
