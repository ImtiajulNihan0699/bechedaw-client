import { apiRequest, toList, toPaginated } from "@/lib/api-client";
import type { Listing, ListingQuery, Paginated } from "@/types";

const BASE = "/api/listings";

export async function fetchListings(
  query: ListingQuery = {},
  token?: string | null
): Promise<Paginated<Listing>> {
  const page = query.page ?? 1;
  const limit = query.limit ?? 12;

  const payload = await apiRequest<unknown>(BASE, {
    token,
    query: {
      search: query.search,
      categoryId: query.categoryId,
      minPrice: query.minPrice,
      maxPrice: query.maxPrice,
      sort: query.sort,
      status: query.status,
      sellerId: query.sellerId,
      page,
      limit,
    },
  });

  return toPaginated<Listing>(payload, page, limit);
}

export async function fetchListing(
  id: string,
  token?: string | null
): Promise<Listing> {
  const payload = await apiRequest<unknown>(`${BASE}/${id}`, { token });

  const record = payload as { data?: Listing } | Listing;

  return ((record as { data?: Listing }).data ?? record) as Listing;
}

export async function fetchFeaturedListings(
  limit = 8
): Promise<Listing[]> {
  const payload = await apiRequest<unknown>(BASE, {
    query: { limit, sort: "newest", status: "available" },
  });

  return toList<Listing>(payload);
}

export type ListingInput = {
  title: string;
  description: string;
  price: number;
  images: string[];
  categoryId: string;
  condition?: string;
  location?: string;
  status?: string;
};

export function createListing(input: ListingInput, token: string) {
  return apiRequest<Listing>(BASE, { method: "POST", body: input, token });
}

export function updateListing(
  id: string,
  input: Partial<ListingInput>,
  token: string
) {
  return apiRequest<Listing>(`${BASE}/${id}`, {
    method: "PATCH",
    body: input,
    token,
  });
}

export function deleteListing(id: string, token: string) {
  return apiRequest<void>(`${BASE}/${id}`, { method: "DELETE", token });
}
