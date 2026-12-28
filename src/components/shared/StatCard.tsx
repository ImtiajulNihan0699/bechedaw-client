import type { LucideIcon } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";

export default function StatCard({
  label,
  value,
  icon: Icon,
  hint,
}: {
  label: string;
  value: string | number;
  icon?: LucideIcon;
  hint?: string;
}) {
  return (
    <Card>
      <CardContent className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-xs font-medium text-muted-foreground">
            {label}
          </p>

          <p className="mt-1 text-2xl font-bold text-foreground">{value}</p>

          {hint ? (
            <p className="mt-1 truncate text-xs text-muted-foreground">
              {hint}
            </p>
          ) : null}
        </div>

        {Icon ? (
          <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary dark:bg-primary/20">
            <Icon className="size-5" />
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
