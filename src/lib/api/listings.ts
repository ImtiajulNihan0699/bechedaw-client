import { apiItems, apiList, apiRequest } from "@/lib/api-client";
import type {
  Listing,
  ListingCondition,
  ListingQuery,
  ListingStatus,
  ModerationStatus,
  Paginated,
} from "@/types";

const BASE = "/api/listings";

/** Public browsing: only active, admin-approved listings come back. */
export function fetchListings(
  query: ListingQuery = {}
): Promise<Paginated<Listing>> {
  return apiList<Listing>(BASE, {
    query: {
      search: query.search,
      category: query.category,
      minPrice: query.minPrice,
      maxPrice: query.maxPrice,
      condition: query.condition,
      location: query.location,
      sort: query.sort,
      page: query.page ?? 1,
      limit: query.limit ?? 12,
    },
  });
}

export function fetchFeaturedListings(limit = 4): Promise<Listing[]> {
  return apiItems<Listing>(BASE, {
    query: { sort: "newest", page: 1, limit },
  });
}

export function fetchListing(
  id: string,
  token?: string | null
): Promise<Listing> {
  return apiRequest<Listing>(`${BASE}/${id}`, { token });
}

/** The signed-in seller's own listings, whatever their moderation state. */
export function fetchMyListings(
  token: string,
  query: { status?: ListingStatus; moderationStatus?: ModerationStatus } = {}
): Promise<Paginated<Listing>> {
  return apiList<Listing>(`${BASE}/my/listings`, {
    token,
    query: { ...query, limit: 100 },
  });
}

/** Every listing, for administrators. */
export function fetchAllListings(
  token: string,
  query: {
    status?: ListingStatus;
    moderationStatus?: ModerationStatus;
    seller?: string;
  } = {}
): Promise<Paginated<Listing>> {
  return apiList<Listing>(`${BASE}/admin/all`, {
    token,
    query: { ...query, limit: 100 },
  });
}

export type ListingInput = {
  title: string;
  description: string;
  price: number;
  quantity: number;
  categoryId: string;
  condition: ListingCondition;
  location: string;
  images: string[];
};

export function createListing(input: ListingInput, token: string) {
  return apiRequest<Listing>(BASE, { method: "POST", body: input, token });
}

/**
 * Fields a seller may change on an existing listing.
 *
 * `status` is included because restocking a sold-out listing has to put it
 * back on the shelf: the backend sets status "sold" when stock reaches zero
 * and never clears it by itself. Changing quantity or status does not affect
 * moderationStatus, so an approved listing stays approved.
 */
export type ListingUpdateInput = Partial<ListingInput> & {
  status?: ListingStatus;
};

export function updateListing(
  id: string,
  input: ListingUpdateInput,
  token: string
) {
  return apiRequest<Listing>(`${BASE}/${id}`, {
    method: "PATCH",
    body: input,
    token,
  });
}

/** Seller-controlled availability. */
export function updateListingStatus(
  id: string,
  status: ListingStatus,
  token: string
) {
  return apiRequest<Listing>(`${BASE}/${id}/status`, {
    method: "PATCH",
    body: { status },
    token,
  });
}

/** Admin moderation decision. */
export function moderateListing(
  id: string,
  moderationStatus: ModerationStatus,
  token: string,
  moderationNote?: string
) {
  return apiRequest<Listing>(`${BASE}/${id}/moderate`, {
    method: "PATCH",
    body: { moderationStatus, moderationNote },
    token,
  });
}

export function deleteListing(id: string, token: string) {
  return apiRequest<null>(`${BASE}/${id}`, { method: "DELETE", token });
}
