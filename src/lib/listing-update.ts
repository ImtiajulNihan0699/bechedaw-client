import type { ListingInput, ListingUpdateInput } from "@/lib/api/listings";
import type { Listing } from "@/types";

/**
 * The fields a seller actually changed, and nothing else.
 *
 * This matters more than it looks. The backend sends a listing back for
 * moderation whenever the request body carries a title, description or image
 * list -- even an unchanged one. PATCHing the whole form on every save would
 * un-approve an approved listing just because its quantity changed, and the
 * seller would be waiting on an admin again.
 *
 * Raising the quantity of a sold-out listing also sets the status back to
 * "active": the backend marks a listing "sold" when the last one is paid for
 * and never clears that by itself, so a restocked listing would stay out of
 * the public feed. moderationStatus is never sent, so an approved listing
 * stays approved and no re-approval is needed.
 */
export function buildListingUpdate(
  payload: ListingInput,
  listing: Listing
): ListingUpdateInput {
  const update: ListingUpdateInput = {};

  if (payload.title !== listing.title) update.title = payload.title;

  if (payload.description !== listing.description) {
    update.description = payload.description;
  }

  if (payload.price !== listing.price) update.price = payload.price;

  if (payload.quantity !== listing.quantity) {
    update.quantity = payload.quantity;
  }

  const currentCategoryId = listing.categoryId ?? listing.category?._id ?? "";
  if (payload.categoryId !== currentCategoryId) {
    update.categoryId = payload.categoryId;
  }

  if (payload.condition !== listing.condition) {
    update.condition = payload.condition;
  }

  if (payload.location !== listing.location) {
    update.location = payload.location;
  }

  const currentImages = listing.images ?? [];
  const imagesChanged =
    payload.images.length !== currentImages.length ||
    payload.images.some((image, index) => image !== currentImages[index]);

  if (imagesChanged) update.images = payload.images;

  // Back on the shelf once there is stock again.
  if (listing.status === "sold" && payload.quantity > 0) {
    update.status = "active";
  }

  return update;
}
