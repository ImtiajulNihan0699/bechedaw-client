import PageHeader from "@/components/shared/PageHeader";
import ListingForm from "@/components/listings/ListingForm";

export default function CreateListingPage() {
  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        title="Create Listing"
        description="Add an item for the Bechedaw community to buy."
      />

      <ListingForm />
    </div>
  );
}
