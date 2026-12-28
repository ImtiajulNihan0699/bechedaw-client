"use client";

import Link from "next/link";
import { CheckCircle2, Clock, XCircle } from "lucide-react";

import PageHeader from "@/components/shared/PageHeader";
import SellerApplicationForm from "@/components/seller/SellerApplicationForm";
import StatusBadge from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { authClient } from "@/lib/auth-client";
import { requireClientToken } from "@/lib/auth-client";
import { fetchMyApplications } from "@/lib/api/seller-applications";
import { formatDate } from "@/lib/format";
import { useAsyncData } from "@/lib/use-async-data";

function StatusCard({
  icon: Icon,
  tone,
  title,
  children,
}: {
  icon: typeof Clock;
  tone: "pending" | "approved" | "rejected";
  title: string;
  children: React.ReactNode;
}) {
  const tones = {
    pending:
      "bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-300",
    approved:
      "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300",
    rejected: "bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-300",
  };

  return (
    <Card>
      <CardContent className="space-y-3">
        <div className="flex items-center gap-3">
          <div
            className={`flex size-11 shrink-0 items-center justify-center rounded-lg ${tones[tone]}`}
          >
            <Icon className="size-5" />
          </div>

          <div className="min-w-0">
            <h3 className="text-base font-semibold text-foreground">
              {title}
            </h3>
            <StatusBadge status={tone} className="mt-1" />
          </div>
        </div>

        <div className="text-sm text-muted-foreground">{children}</div>
      </CardContent>
    </Card>
  );
}

export default function BecomeSellerPage() {
  const { data: session, isPending } = authClient.useSession();

  const sessionStatus = (
    session?.user as { sellerStatus?: string | null } | undefined
  )?.sellerStatus;

  // The application record is the source of truth; the session field is the
  // fallback while the backend is still catching up.
  const applications = useAsyncData("my-seller-applications", async () =>
    fetchMyApplications(await requireClientToken())
  );

  // The backend returns them newest first.
  const application = {
    data: applications.data?.[0] ?? null,
    error: applications.error,
    loading: applications.loading,
    reload: applications.reload,
  };

  if (isPending || application.loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-40 w-full rounded-xl" />
      </div>
    );
  }

  const status = application.data?.status ?? sessionStatus ?? "not_applicable";

  return (
    <div className="max-w-2xl space-y-6">
      <PageHeader
        title="Become a Seller"
        description="Sell your own items on Bechedaw once an administrator approves you."
      />

      {status === "pending" ? (
        <StatusCard
          icon={Clock}
          tone="pending"
          title="Your application is under review"
        >
          <p>
            We received your application
            {application.data?.createdAt
              ? ` on ${formatDate(application.data.createdAt)}`
              : ""}
            . Seller tools unlock as soon as it is approved, and you will see
            the change here.
          </p>
        </StatusCard>
      ) : status === "approved" ? (
        <StatusCard
          icon={CheckCircle2}
          tone="approved"
          title="You are an approved seller"
        >
          <p>Your seller dashboard is ready.</p>

          <Button className="mt-3" render={<Link href="/dashboard/seller" />}>
            Go to Seller Dashboard
          </Button>
        </StatusCard>
      ) : status === "rejected" ? (
        <>
          <StatusCard
            icon={XCircle}
            tone="rejected"
            title="Your application was not approved"
          >
            {application.data?.adminNote ? (
              <p className="mb-2 rounded-lg bg-muted p-3 text-foreground">
                {application.data.adminNote}
              </p>
            ) : null}

            <p>
              An administrator reviewed your application and could not approve
              it. You are welcome to apply again with more detail, or{" "}
              <Link
                href="/contact"
                className="font-medium text-primary hover:underline"
              >
                contact support
              </Link>{" "}
              to find out more.
            </p>
          </StatusCard>

          <SellerApplicationForm onSubmitted={application.reload} />
        </>
      ) : (
        <SellerApplicationForm onSubmitted={application.reload} />
      )}

      {application.error && status === "not_applicable" ? (
        <p className="text-xs text-muted-foreground">
          We could not check for an existing application ({application.error}).
          You can still submit the form above.
        </p>
      ) : null}
    </div>
  );
}
