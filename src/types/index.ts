/**
 * Shared data shapes for the Bechedaw frontend.
 *
 * The backend mounts these resources in bechedaw-server/src/routes/index.js:
 *   /api/users  /api/categories  /api/listings  /api/orders
 *   /api/payments  /api/reviews  /api/seller-applications
 *
 * The mount paths above are fixed by the backend. The field names below are the
 * contract the frontend reads; if the backend names a field differently, change
 * it here and in src/lib/api/ only -- no page or component reads raw JSON.
 */

export type UserRole = "user" | "seller" | "admin";

export type SellerStatus =
  | "not_applicable"
  | "pending"
  | "approved"
  | "rejected";

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: UserRole;
  sellerStatus: SellerStatus;
  createdAt?: string;
};

export type Category = {
  _id: string;
  name: string;
  slug?: string;
  description?: string;
  image?: string | null;
  listingCount?: number;
};

export type ListingStatus = "available" | "sold" | "pending" | "removed";

export type ListingCondition = "new" | "like_new" | "good" | "fair" | "used";

export type Listing = {
  _id: string;
  title: string;
  description: string;
  price: number;
  images: string[];
  condition?: ListingCondition;
  status: ListingStatus;
  location?: string;
  categoryId: string;
  categoryName?: string;
  sellerId: string;
  sellerName?: string;
  sellerImage?: string | null;
  createdAt?: string;
  updatedAt?: string;
};

export type OrderStatus =
  | "pending"
  | "paid"
  | "shipped"
  | "completed"
  | "cancelled";

export type OrderItem = {
  listingId: string;
  title: string;
  price: number;
  quantity: number;
  image?: string | null;
  sellerId?: string;
};

export type Order = {
  _id: string;
  buyerId: string;
  buyerName?: string;
  items: OrderItem[];
  totalAmount: number;
  status: OrderStatus;
  paymentStatus?: "unpaid" | "paid" | "refunded";
  checkoutSessionId?: string;
  shippingAddress?: string;
  createdAt?: string;
};

export type Payment = {
  _id: string;
  orderId: string;
  buyerId: string;
  buyerName?: string;
  amount: number;
  currency?: string;
  status: "pending" | "succeeded" | "failed" | "refunded";
  checkoutSessionId?: string;
  createdAt?: string;
};

export type Review = {
  _id: string;
  listingId: string;
  listingTitle?: string;
  authorId: string;
  authorName?: string;
  authorImage?: string | null;
  rating: number;
  comment: string;
  status?: "visible" | "hidden";
  createdAt?: string;
};

export type SellerApplication = {
  _id: string;
  userId: string;
  userName?: string;
  userEmail?: string;
  shopName: string;
  phone: string;
  address: string;
  description: string;
  status: Exclude<SellerStatus, "not_applicable">;
  createdAt?: string;
  reviewedAt?: string;
};

export type ManagedUser = {
  _id: string;
  name: string;
  email: string;
  image?: string | null;
  role: UserRole;
  sellerStatus: SellerStatus;
  createdAt?: string;
};

/** Collection responses carry their total so the UI can paginate. */
export type Paginated<T> = {
  items: T[];
  total: number;
  page: number;
  limit: number;
};

export type ListingQuery = {
  search?: string;
  categoryId?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: "newest" | "oldest" | "price_asc" | "price_desc";
  page?: number;
  limit?: number;
  sellerId?: string;
  status?: ListingStatus;
};

export type AdminStats = {
  totalUsers: number;
  totalSellers: number;
  totalListings: number;
  totalOrders: number;
  totalRevenue: number;
  pendingApplications: number;
};

export type SellerStats = {
  totalListings: number;
  activeListings: number;
  totalSales: number;
  totalRevenue: number;
};

export type AssistantReply = {
  answer: string;
  listings?: Listing[];
};
