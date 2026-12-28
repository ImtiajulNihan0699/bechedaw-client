/**
 * Data shapes returned by the Bechedaw backend (bechedaw-server).
 *
 * These mirror the documented API contract in that repository's README and the
 * document builders in src/module/<feature>/model.js. Every endpoint answers
 * with { success, data } and list endpoints add a `pagination` object.
 */

export type UserRole = "user" | "seller" | "admin";

export type SellerStatus =
  | "not_applicable"
  | "pending"
  | "approved"
  | "rejected";

export type AccountStatus = "active" | "suspended";

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: UserRole;
  sellerStatus: SellerStatus;
};

export type ManagedUser = {
  _id: string;
  name: string;
  email: string;
  image?: string | null;
  role: UserRole;
  sellerStatus: SellerStatus;
  accountStatus?: AccountStatus;
  shopName?: string;
  phone?: string;
  address?: string;
  createdAt?: string;
};

export type Category = {
  _id: string;
  name: string;
  slug?: string;
  description?: string;
  /** A short icon name chosen by an administrator, not an image URL. */
  icon?: string;
  isActive?: boolean;
  createdAt?: string;
};

/** Whether the seller is currently offering the item. */
export type ListingStatus = "active" | "inactive" | "sold";

/** Whether an administrator has cleared the listing for public display. */
export type ModerationStatus = "pending" | "approved" | "rejected";

export type ListingCondition = "new" | "like_new" | "used" | "refurbished";

export type ListingSeller = {
  _id: string;
  name?: string;
  image?: string | null;
  shopName?: string;
};

export type Listing = {
  _id: string;
  title: string;
  description: string;
  price: number;
  currency?: string;
  quantity: number;
  categoryId: string;
  sellerId: string;
  condition: ListingCondition;
  location: string;
  images: string[];
  status: ListingStatus;
  moderationStatus: ModerationStatus;
  moderationNote?: string;
  createdAt?: string;
  updatedAt?: string;
  /**
   * Derived by the backend from quantity alone, so stock is never confused
   * with moderation: "in_stock" when quantity > 0, otherwise "sold_out".
   */
  inStock?: boolean;
  availability?: "in_stock" | "sold_out";
  /** Attached by the backend when listings are read. */
  category?: { _id: string; name: string; slug?: string } | null;
  seller?: ListingSeller | null;
  /** Embedded by the backend so a page of cards needs no extra requests. */
  reviewSummary?: RatingSummary | null;
};

export type OrderStatus =
  | "pending_payment"
  | "paid"
  | "processing"
  | "shipped"
  | "completed"
  | "cancelled";

export type ShippingAddress = {
  fullName: string;
  phone: string;
  addressLine: string;
  city: string;
  postalCode?: string;
  note?: string;
};

/** One listing per order, as the backend models it. */
export type Order = {
  _id: string;
  listingId: string;
  buyerId: string;
  sellerId: string;
  listingTitle: string;
  listingImage?: string;
  unitPrice: number;
  quantity: number;
  totalAmount: number;
  currency?: string;
  status: OrderStatus;
  paymentStatus?: "unpaid" | "paid";
  shippingAddress?: ShippingAddress;
  buyer?: { _id: string; name?: string; email?: string } | null;
  seller?: ListingSeller | null;
  payment?: Payment | null;
  createdAt?: string;
  paidAt?: string;
};

export type PaymentStatus = "created" | "paid" | "failed";

export type Payment = {
  _id: string;
  orderId: string;
  buyerId: string;
  sellerId?: string;
  stripeSessionId?: string;
  stripePaymentIntentId?: string | null;
  amount: number;
  currency?: string;
  status: PaymentStatus;
  createdAt?: string;
  paidAt?: string;
};

export type ReviewStatus = "visible" | "hidden";

export type Review = {
  _id: string;
  orderId: string;
  listingId: string;
  sellerId: string;
  reviewerId: string;
  rating: number;
  comment: string;
  status: ReviewStatus;
  createdAt?: string;
  /**
   * Attached by the backend on every review it lists: the product reviewed,
   * who sold it and who wrote it. Any of them is null if that record is gone.
   */
  reviewer?: { _id: string; name?: string; image?: string | null } | null;
  listing?: { _id: string; title?: string } | null;
  seller?: ListingSeller | null;
};

export type RatingSummary = {
  averageRating: number;
  totalReviews: number;
};

export type ApplicationStatus = "pending" | "approved" | "rejected";

export type SellerApplication = {
  _id: string;
  userId: string;
  shopName: string;
  description: string;
  phone: string;
  address: string;
  website?: string;
  status: ApplicationStatus;
  adminNote?: string;
  reviewedAt?: string | null;
  createdAt?: string;
  /** Attached for administrators. */
  applicant?: {
    _id: string;
    name?: string;
    email?: string;
    image?: string | null;
  } | null;
};

/** GET /api/seller-applications/me/status */
export type SellerApplicationStatus = {
  hasApplied: boolean;
  applicationStatus: ApplicationStatus | null;
  adminNote?: string;
  role: UserRole;
  sellerStatus: SellerStatus;
  canSell: boolean;
};

export type Pagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};

export type Paginated<T> = {
  items: T[];
  pagination: Pagination;
};

export type ListingQuery = {
  search?: string;
  /** Category id. The backend calls this `category`. */
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  condition?: ListingCondition;
  location?: string;
  sort?: "newest" | "oldest" | "price_asc" | "price_desc" | "title_asc";
  page?: number;
  limit?: number;
};

export type AssistantReply = {
  answer: string;
  referencedListings?: Listing[];
};
