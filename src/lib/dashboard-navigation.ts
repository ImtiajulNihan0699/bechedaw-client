import {
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  Package,
  PlusCircle,
  ShoppingBag,
  Star,
  Store,
  Tag,
  User,
  Users,
  type LucideIcon,
} from "lucide-react";

export type DashboardNavItem = {
  title: string;
  href: string;
  icon: LucideIcon;
};

export type DashboardUser = {
  role?: string | null;
  sellerStatus?: string | null;
};

export const userDashboardRoutes: DashboardNavItem[] = [
  { title: "Overview", href: "/dashboard/user", icon: LayoutDashboard },
  { title: "Orders", href: "/dashboard/user/orders", icon: ShoppingBag },
  { title: "Reviews", href: "/dashboard/user/reviews", icon: Star },
  {
    title: "Become a Seller",
    href: "/dashboard/user/become-seller",
    icon: Store,
  },
  { title: "Profile", href: "/dashboard/user/profile", icon: User },
];

export const sellerDashboardRoutes: DashboardNavItem[] = [
  { title: "Overview", href: "/dashboard/seller", icon: LayoutDashboard },
  { title: "Listings", href: "/dashboard/seller/listings", icon: Package },
  {
    title: "Create Listing",
    href: "/dashboard/seller/listings/create",
    icon: PlusCircle,
  },
  { title: "Sales", href: "/dashboard/seller/sales", icon: ClipboardList },
  { title: "Purchases", href: "/dashboard/seller/purchases", icon: ShoppingBag },
  { title: "Reviews", href: "/dashboard/seller/reviews", icon: Star },
  { title: "Profile", href: "/dashboard/seller/profile", icon: User },
];

export const adminDashboardRoutes: DashboardNavItem[] = [
  { title: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
  { title: "Users", href: "/dashboard/admin/users", icon: Users },
  { title: "Sellers", href: "/dashboard/admin/sellers", icon: Store },
  { title: "Listings", href: "/dashboard/admin/listings", icon: Package },
  { title: "Categories", href: "/dashboard/admin/categories", icon: Tag },
  { title: "Orders", href: "/dashboard/admin/orders", icon: ShoppingBag },
  {
    title: "Transactions",
    href: "/dashboard/admin/transactions",
    icon: CreditCard,
  },
  { title: "Reviews", href: "/dashboard/admin/reviews", icon: Star },
];

export function getDashboardRoutes(
  role?: string | null,
  sellerStatus?: string | null
): DashboardNavItem[] {
  if (role === "admin") return adminDashboardRoutes;
  if (role === "seller" && sellerStatus === "approved")
    return sellerDashboardRoutes;
  return userDashboardRoutes;
}

export function getDashboardHref(user?: DashboardUser | null): string {
  const role = user?.role ?? "user";
  const sellerStatus = user?.sellerStatus;

  if (role === "admin") return "/dashboard/admin";

  if (role === "seller") {
    return sellerStatus === "approved"
      ? "/dashboard/seller"
      : "/dashboard/user/become-seller";
  }

  return "/dashboard/user";
}

/** Where the "Profile Settings" entry should take this user. */
export function getProfileHref(user?: DashboardUser | null): string {
  const role = user?.role ?? "user";

  if (role === "admin") return "/dashboard/admin";

  if (role === "seller" && user?.sellerStatus === "approved") {
    return "/dashboard/seller/profile";
  }

  return "/dashboard/user/profile";
}
