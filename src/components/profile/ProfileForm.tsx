"use client";

import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { User } from "lucide-react";
import { toast } from "sonner";

import ImageUploadField from "@/components/shared/ImageUploadField";
import StatusBadge from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { authClient, requireClientToken } from "@/lib/auth-client";
import { updateProfile } from "@/lib/api/users";
import { getErrorMessage } from "@/lib/api-client";

type ProfileUser = {
  name?: string | null;
  email?: string | null;
  image?: string | null;
  role?: string;
  sellerStatus?: string;
};

/**
 * The fields are split out so their state can be initialised straight from the
 * loaded session, rather than being patched in once it arrives.
 */
function ProfileFields({
  user,
  onSaved,
}: {
  user: ProfileUser;
  onSaved: () => Promise<void> | void;
}) {
  const router = useRouter();

  const [name, setName] = useState(user.name ?? "");
  const [images, setImages] = useState<string[]>(
    user.image ? [user.image] : []
  );
  const [saving, setSaving] = useState(false);

  const role = user.role ?? "user";

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (name.trim().length < 2) {
      toast.error("Please enter your name.");
      return;
    }

    setSaving(true);

    try {
      // Name and photo belong to the account itself.
      const result = await authClient.updateUser({
        name: name.trim(),
        image: images[0] ?? "",
      });

      if (result.error) {
        throw new Error(
          result.error.message || "Could not save your profile."
        );
      }

      // Then keep the marketplace's own copy in step. If that part fails the
      // person is told exactly what did and did not save.
      try {
        const token = await requireClientToken();

        await updateProfile({ name: name.trim(), image: images[0] }, token);
      } catch (backendError) {
        toast.warning(
          `Saved to your account, but the marketplace copy did not update: ${getErrorMessage(
            backendError
          )}`
        );

        await onSaved();
        router.refresh();
        return;
      }

      toast.success("Profile updated.");

      await onSaved();
      router.refresh();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="flex items-center gap-4">
        {user.image ? (
          <Image
            src={user.image}
            alt={user.name ?? "Profile picture"}
            width={64}
            height={64}
            className="size-16 rounded-full object-cover"
          />
        ) : (
          <div className="flex size-16 items-center justify-center rounded-full bg-primary/10 text-primary dark:bg-primary/20">
            <User className="size-7" />
          </div>
        )}

        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-foreground">
            {user.email}
          </p>

          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            <StatusBadge status={role} />

            {role === "seller" && user.sellerStatus ? (
              <StatusBadge status={user.sellerStatus} />
            ) : null}
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="profile-name">Full Name</Label>
        <Input
          id="profile-name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Enter your full name"
          className="text-foreground"
          required
        />
      </div>

      <ImageUploadField
        value={images}
        onChange={setImages}
        max={1}
        label="Profile Picture"
        description="One photo, JPEG/PNG/GIF/WEBP up to 5MB."
      />

      <p className="text-xs text-muted-foreground">
        Your email address cannot be changed here.
      </p>

      <Button type="submit" disabled={saving}>
        {saving ? "Saving..." : "Save Changes"}
      </Button>
    </form>
  );
}

export default function ProfileForm() {
  const { data: session, isPending, refetch } = authClient.useSession();

  const user = session?.user as ProfileUser | undefined;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Your profile</CardTitle>
        <CardDescription>
          This is what other people on Bechedaw see.
        </CardDescription>
      </CardHeader>

      <CardContent>
        {isPending ? (
          <div className="space-y-4">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-40" />
          </div>
        ) : !user ? (
          <p className="text-sm text-muted-foreground">
            Sign in to manage your profile.
          </p>
        ) : (
          <ProfileFields
            // A new key remounts the fields if the signed-in person changes.
            key={user.email ?? "profile"}
            user={user}
            onSaved={async () => {
              await refetch();
            }}
          />
        )}
      </CardContent>
    </Card>
  );
}
