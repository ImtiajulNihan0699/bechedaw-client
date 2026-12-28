const formatter = new Intl.NumberFormat("en-BD", {
  style: "currency",
  currency: "BDT",
  maximumFractionDigits: 0,
});

export function formatPrice(amount: number) {
  if (!Number.isFinite(amount)) return "—";

  return formatter.format(amount);
}

export default function Price({
  amount,
  className,
}: {
  amount: number;
  className?: string;
}) {
  return <span className={className}>{formatPrice(amount)}</span>;
}
