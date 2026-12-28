
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Mail, Lock, ShoppingBag } from "lucide-react";
import { toast } from "sonner";

import { signIn, signInWithGoogle } from "@/lib/auth-client";

/**
 * Where to land after signing in. The proxy adds ?callbackURL=... when it
 * bounces a signed-out visitor away from a private page. Only relative paths
 * are accepted, so the parameter can't be used to redirect off-site.
 */
function getCallbackUrl() {
  if (typeof window === "undefined") return "/";

  const value = new URLSearchParams(window.location.search).get("callbackURL");

  return value && value.startsWith("/") && !value.startsWith("//")
    ? value
    : "/";
}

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

export default function SigninPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  async function handleGoogleSignin() {
    setGoogleLoading(true);

    try {
      const result = await signInWithGoogle(getCallbackUrl());

      if (result.error) {
        throw new Error(
          result.error.message || "Google sign-in is unavailable."
        );
      }

      // On success Better Auth redirects the browser to Google, so there is
      // nothing further to do here.
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Could not start Google sign-in. Please try again."
      );
      setGoogleLoading(false);
    }
  }

  async function handleSignin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setLoading(true);

    try {
      const result = await signIn.email({
        email,
        password,
      });

      if (result.error) {
        throw new Error(
          result.error.message || "Unable to sign in."
        );
      }

      toast.success("Signed in successfully!");

      router.replace(getCallbackUrl());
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
      <Card className="w-full max-w-md border-none shadow-lg">
        <CardHeader className="space-y-2 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-brand-teal text-white">
            <ShoppingBag size={28} />
          </div>

          <CardTitle className="text-2xl font-bold text-foreground">
            Welcome Back
          </CardTitle>

          <CardDescription>
            Sign in to your Bechedaw account.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSignin} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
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
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 text-foreground"
                  required
                />
              </div>
            </div>

            <Button
              type="submit"
              disabled={loading || googleLoading}
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90 dark:bg-brand-teal dark:hover:bg-brand-teal/90"
            >
              {loading ? "Signing In..." : "Sign In"}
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
              onClick={handleGoogleSignin}
              disabled={loading || googleLoading}
            >
              {googleLoading ? "Redirecting..." : "Continue with Google"}
            </Button>

            <p className="text-center text-sm text-muted-foreground">
              Don&apos;t have an account?{" "}
              <Link
                href="/signup"
                className="font-semibold text-primary hover:underline focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
              >
                Create Account
              </Link>
            </p>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
