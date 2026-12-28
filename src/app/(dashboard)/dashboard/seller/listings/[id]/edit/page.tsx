import EditListingView from "@/components/listings/EditListingView";

export default async function EditListingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <EditListingView id={id} />;
}
