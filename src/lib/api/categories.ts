import { apiRequest, toList } from "@/lib/api-client";
import type { Category } from "@/types";

const BASE = "/api/categories";

export async function fetchCategories(): Promise<Category[]> {
  const payload = await apiRequest<unknown>(BASE);

  return toList<Category>(payload);
}

export async function fetchCategory(id: string): Promise<Category> {
  const payload = await apiRequest<unknown>(`${BASE}/${id}`);

  const record = payload as { data?: Category } | Category;

  return ((record as { data?: Category }).data ?? record) as Category;
}

export type CategoryInput = {
  name: string;
  description?: string;
  image?: string;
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
  return apiRequest<void>(`${BASE}/${id}`, { method: "DELETE", token });
}
