"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  User,
  Mail,
  Lock,
  ImagePlus,
  ShoppingBag,
} from "lucide-react";
import { toast } from "sonner";

import { signUp, signInWithGoogle } from "@/lib/auth-client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function SignupPage() {
  const router = useRouter();

  // Every account is created as a buyer. Choosing "sell" only decides where we
  // send the person afterwards -- the seller role itself is granted by an
  // administrator approving their application.
  const [intent, setIntent] = useState<"buy" | "sell">("buy");
  const [image, setImage] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  async function handleGoogleSignup() {
    setGoogleLoading(true);

    try {
      const result = await signInWithGoogle(
        intent === "sell" ? "/dashboard/user/become-seller" : "/"
      );

      if (result.error) {
        throw new Error(
          result.error.message || "Google sign-up is unavailable."
        );
      }
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Could not start Google sign-up. Please try again."
      );
      setGoogleLoading(false);
    }
  }

  async function handleSignup(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const formData = new FormData(e.currentTarget);

    const name = formData.get("name")?.toString().trim() || "";
    const email = formData.get("email")?.toString().trim() || "";
    const password = formData.get("password")?.toString() || "";
    const confirmPassword =
      formData.get("confirmPassword")?.toString() || "";

    if (password !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    if (password.length < 8) {
      toast.error("Password must be at least 8 characters long.");
      return;
    }

    setLoading(true);

    try {
      let imageUrl: string | undefined;

      // Upload profile picture to ImgBB
      if (image) {
        const uploadData = new FormData();
        uploadData.append("image", image);

        const uploadResponse = await fetch("/api/upload", {
          method: "POST",
          body: uploadData,
        });

        const uploadResult = await uploadResponse.json();

        if (!uploadResponse.ok) {
          throw new Error(
            uploadResult.message || "Profile picture upload failed."
          );
        }

        imageUrl = uploadResult.imageUrl;
        toast.success("Profile picture uploaded successfully!");
      }

      // Create account using Better Auth
      const result = await signUp.email({
        name,
        email,
        password,
        ...(imageUrl ? { image: imageUrl } : {}),
      });

      if (result.error) {
        throw new Error(result.error.message || "Signup failed.");
      }

      toast.success("Account created successfully!");

      // Someone who joined to sell goes straight to the application form.
      router.replace(
        intent === "sell" ? "/dashboard/user/become-seller" : "/"
      );
      router.refresh();
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-brand-warm px-4 py-10 dark:bg-background">
      <Card className="w-full max-w-lg border-none shadow-lg">
        <CardHeader className="space-y-2 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-brand-teal text-white">
            <ShoppingBag size={28} />
          </div>

          <CardTitle className="text-2xl font-bold text-foreground">
            Create Your Account
          </CardTitle>

          <CardDescription>
            Join Bechedaw and start buying or selling today.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSignup} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <div className="relative">
                <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="name"
                  name="name"
                  placeholder="Enter your full name"
                  className="pl-10 text-foreground"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="Enter your email"
                  className="pl-10 text-foreground"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="password"
                  name="password"
                  type="password"
                  placeholder="Create a password"
                  className="pl-10 text-foreground"
                  minLength={8}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <Input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                placeholder="Confirm your password"
                className="text-foreground"
                minLength={8}
                required
              />
            </div>

            <div className="space-y-2">
              <Label>What brings you to Bechedaw?</Label>
              <Select
                value={intent}
                onValueChange={(value) =>
                  setIntent(value as "buy" | "sell")
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Choose an option" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="buy">I want to buy</SelectItem>
                  <SelectItem value="sell">I want to sell</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Everyone starts as a buyer. Choose selling and we will take you
                to the seller application once your account is ready.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="image">Profile Picture</Label>
              <div className="flex items-center gap-3">
                <ImagePlus className="h-5 w-5 text-muted-foreground" />
                <Input
                  id="image"
                  type="file"
                  accept="image/jpeg,image/png,image/gif,image/webp"
                  onChange={(e) =>
                    setImage(e.target.files?.[0] || null)
                  }
                  className="text-foreground file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-secondary file:px-2 file:py-1 file:text-secondary-foreground"
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Choose an image for your profile (optional).
              </p>
            </div>

            <Button
              type="submit"
              disabled={loading || googleLoading}
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90 dark:bg-brand-teal dark:hover:bg-brand-teal/90"
            >
              {loading ? "Creating Account..." : "Create Account"}
            </Button>

            <div className="relative py-2">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center">
                <span className="bg-card px-3 text-xs text-muted-foreground">
                  OR CONTINUE WITH
                </span>
              </div>
            </div>

            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={handleGoogleSignup}
              disabled={loading || googleLoading}
            >
              {googleLoading ? "Redirecting..." : "Continue with Google"}
            </Button>

            <p className="text-center text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link
                href="/signin"
                className="font-semibold text-primary hover:underline focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
              >
                Sign in
              </Link>
            </p>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
