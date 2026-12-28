import PageHeader from "@/components/shared/PageHeader";
import ProfileForm from "@/components/profile/ProfileForm";

export default function SellerProfilePage() {
  return (
    <div className="max-w-2xl space-y-6">
      <PageHeader
        title="Profile"
        description="Update the name and photo shown on your Bechedaw account."
      />

      <ProfileForm />
    </div>
  );
}
