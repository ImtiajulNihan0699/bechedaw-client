import { fetchListings } from "@/lib/api/listings";
import type { Listing } from "@/types";

/**
 * Real listings for the chatbot to answer from.
 *
 * Everything here goes through the existing public listings endpoint on the
 * Express backend (GET /api/listings) via the shared API client, so the base
 * URL is still read in exactly one place. No Authorization header is sent and
 * none should be: an unauthenticated call cannot reach orders, payments, the
 * user directory, seller dashboards or admin routes, which is what keeps
 * private data out of the model's reach by construction.
 *
 * The backend guarantees that this endpoint returns only approved listings,
 * never pending, rejected or seller-deactivated ones, and that the seller
 * object carries nothing but a name, shop name, image and id.
 */

/** How many listings may be put in front of the model. Never the whole table. */
const MAX_REFERENCE_LISTINGS = 8;

/** Fetched per search term; two terms at most. */
const PER_QUERY_LIMIT = 10;

/** Words that mean the visitor is asking about things for sale. */
const SHOPPING_HINTS = [
  "buy",
  "buying",
  "purchase",
  "price",
  "prices",
  "cost",
  "cheap",
  "cheapest",
  "expensive",
  "affordable",
  "budget",
  "available",
  "availability",
  "stock",
  "sold",
  "listing",
  "listings",
  "product",
  "products",
  "item",
  "items",
  "sale",
  "selling",
  "shop",
  "find",
  "looking",
  "show",
  "recommend",
  "recommendation",
  "suggest",
  "search",
  "under",
  "below",
  "over",
  "above",
  "taka",
  "tk",
  "bdt",
  "deal",
  "deals",
  "anything",
];

/** Common words that make a poor substring search on title or description. */
const STOP_WORDS = new Set([
  ...SHOPPING_HINTS,
  "the","a","an","and","or","but","if","is","are","was","were","be","been",
  "do","does","did","can","could","would","should","will","shall","may",
  "i","you","we","they","he","she","it","me","my","your","our","their",
  "what","which","who","whom","where","when","why","how","that","this",
  "these","those","there","here","for","from","with","without","about",
  "into","than","then","to","of","on","in","at","by","as","have","has",
  "had","any","some","all","more","most","less","least","much","many",
  "good","best","new","old","got","get","want","need","like","please",
  "hello","hi","hey","thanks","thank","bechedaw","marketplace","site",
  "website","now","right","currently","something","things",
]);

export type ListingReference = {
  id: string;
  title: string;
  price: number;
  currency: string;
  condition: string;
  location: string;
  category: string | null;
  sellerName: string | null;
  quantity: number;
  availability: "in_stock" | "sold_out";
  averageRating: number | null;
  totalReviews: number;
  description: string;
};

export type ListingLookup = {
  /** True when the question looked like it was about things for sale. */
  searched: boolean;
  listings: ListingReference[];
  /** Set when the backend could not be reached, so the UI can say so. */
  failed: boolean;
};

function words(message: string): string[] {
  return message
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter(Boolean);
}

/** Whether the question is about what is for sale rather than how the site works. */
export function looksLikeShopping(message: string): boolean {
  const tokens = words(message);

  return tokens.some((token) => SHOPPING_HINTS.includes(token));
}

/**
 * Picks search terms.
 *
 * The backend matches `search` as a substring of the title or description, so
 * a whole sentence would match nothing. Single meaningful words are used
 * instead, longest first, and at most two are tried.
 */
function searchTerms(message: string): string[] {
  const candidates = words(message)
    .filter((token) => token.length >= 3 && !STOP_WORDS.has(token))
    .filter((token) => !/^\d+$/.test(token));

  return [...new Set(candidates)]
    .sort((left, right) => right.length - left.length)
    .slice(0, 2);
}

/** Reads "under 20000" and "over 5000" style bounds out of the question. */
function priceBounds(message: string): { minPrice?: number; maxPrice?: number } {
  const text = message.toLowerCase().replace(/,/g, "");
  const bounds: { minPrice?: number; maxPrice?: number } = {};

  const under = text.match(
    /(?:under|below|less than|cheaper than|up to|max(?:imum)?)\s*(?:tk|bdt|taka)?\s*(\d{2,9})/
  );
  const over = text.match(
    /(?:over|above|more than|at least|from|min(?:imum)?)\s*(?:tk|bdt|taka)?\s*(\d{2,9})/
  );

  if (under) bounds.maxPrice = Number(under[1]);
  if (over) bounds.minPrice = Number(over[1]);

  return bounds;
}

/** Only the public fields, and a description short enough to be useful. */
function toReference(listing: Listing): ListingReference {
  return {
    id: listing._id,
    title: listing.title,
    price: listing.price,
    currency: (listing.currency ?? "bdt").toUpperCase(),
    condition: listing.condition,
    location: listing.location,
    category: listing.category?.name ?? null,
    sellerName: listing.seller?.shopName || listing.seller?.name || null,
    quantity: listing.quantity,
    availability:
      listing.availability ?? (listing.quantity > 0 ? "in_stock" : "sold_out"),
    averageRating: listing.reviewSummary?.totalReviews
      ? listing.reviewSummary.averageRating
      : null,
    totalReviews: listing.reviewSummary?.totalReviews ?? 0,
    description: listing.description.slice(0, 300),
  };
}

/**
 * Looks up listings for a question.
 *
 * A failure to reach the backend is reported rather than hidden, so the
 * chatbot can say that listing information could not be retrieved instead of
 * answering from nothing.
 */
export async function lookUpListings(message: string): Promise<ListingLookup> {
  const shopping = looksLikeShopping(message);
  const terms = searchTerms(message);
  const bounds = priceBounds(message);

  // A price bound on its own ("anything under 5000") is still a product search.
  const hasQuery =
    terms.length > 0 ||
    bounds.minPrice !== undefined ||
    bounds.maxPrice !== undefined;

  if (!shopping && !hasQuery) {
    return { searched: false, listings: [], failed: false };
  }

  const queries = terms.length > 0 ? terms : [undefined];
  const found = new Map<string, Listing>();

  try {
    for (const term of queries) {
      const page = await fetchListings({
        search: term,
        minPrice: bounds.minPrice,
        maxPrice: bounds.maxPrice,
        sort: "price_asc",
        page: 1,
        limit: PER_QUERY_LIMIT,
      });

      for (const listing of page.items) {
        if (!found.has(listing._id)) found.set(listing._id, listing);
      }

      // One good term is enough; only widen when it found nothing.
      if (found.size > 0) break;
    }
  } catch {
    console.error("Chat listing lookup failed to reach the backend.");

    return { searched: shopping || hasQuery, listings: [], failed: true };
  }

  return {
    searched: true,
    listings: [...found.values()]
      .slice(0, MAX_REFERENCE_LISTINGS)
      .map(toReference),
    failed: false,
  };
}

/** Renders the lookup as the reference block that goes to the model. */
export function listingDataBlock(lookup: ListingLookup): string {
  if (!lookup.searched) return "";

  if (lookup.failed) {
    return [
      "LISTING DATA",
      "Unavailable: the marketplace could not be reached for this question.",
      "Tell the visitor that listing information could not be retrieved right",
      "now and ask them to try again. Do not describe any listing.",
    ].join("\n");
  }

  if (lookup.listings.length === 0) {
    return [
      "LISTING DATA",
      "No listing matched this question.",
      "Say plainly that you could not find a matching listing, and suggest",
      "browsing /listings or trying different words. Do not invent anything.",
    ].join("\n");
  }

  const rows = lookup.listings.map((listing) =>
    [
      `- title: ${listing.title}`,
      `  id: ${listing.id}`,
      `  price: ${listing.price} ${listing.currency}`,
      `  availability: ${listing.availability}`,
      `  quantity in stock: ${listing.quantity}`,
      `  condition: ${listing.condition}`,
      `  location: ${listing.location}`,
      `  category: ${listing.category ?? "uncategorised"}`,
      `  seller: ${listing.sellerName ?? "a Bechedaw seller"}`,
      `  rating: ${
        listing.averageRating === null
          ? "no reviews yet"
          : `${listing.averageRating} from ${listing.totalReviews} review(s)`
      }`,
      `  description: ${listing.description}`,
    ].join("\n")
  );

  return [
    "LISTING DATA",
    "These are the only listings you may describe. They are real and current.",
    ...rows,
  ].join("\n");
}
