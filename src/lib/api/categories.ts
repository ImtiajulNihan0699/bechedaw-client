import { apiItems, apiRequest } from "@/lib/api-client";
import type { Category } from "@/types";

const BASE = "/api/categories";

export function fetchCategories(
  options: { includeInactive?: boolean; token?: string | null } = {}
): Promise<Category[]> {
  return apiItems<Category>(BASE, {
    token: options.token,
    query: options.includeInactive ? { includeInactive: "true" } : undefined,
  });
}

export function fetchCategory(id: string): Promise<Category> {
  return apiRequest<Category>(`${BASE}/${id}`);
}

export type CategoryInput = {
  name: string;
  description?: string;
  /** A short icon name, not an image URL. */
  icon?: string;
  isActive?: boolean;
};

export function createCategory(input: CategoryInput, token: string) {
  return apiRequest<Category>(BASE, { method: "POST", body: input, token });
}

export function updateCategory(
  id: string,
  input: Partial<CategoryInput>,
  token: string
) {
  return apiRequest<Category>(`${BASE}/${id}`, {
    method: "PATCH",
    body: input,
    token,
  });
}

export function deleteCategory(id: string, token: string) {
  return apiRequest<null>(`${BASE}/${id}`, { method: "DELETE", token });
}
