export default async function EditListingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <section className="space-y-3">
      <h2 className="text-2xl font-bold text-foreground">Edit Listing</h2>
      <p className="text-sm text-muted-foreground">
        Editing for listing {id} will appear here soon.
      </p>
    </section>
  );
}
