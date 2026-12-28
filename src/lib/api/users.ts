import { apiRequest, toList } from "@/lib/api-client";
import type { AdminStats, ManagedUser, SellerStats, UserRole } from "@/types";

const BASE = "/api/users";

export async function fetchUsers(token: string): Promise<ManagedUser[]> {
  const payload = await apiRequest<unknown>(BASE, { token });

  return toList<ManagedUser>(payload);
}

export async function fetchSellers(token: string): Promise<ManagedUser[]> {
  const payload = await apiRequest<unknown>(BASE, {
    token,
    query: { role: "seller" },
  });

  return toList<ManagedUser>(payload);
}

export function updateUserRole(id: string, role: UserRole, token: string) {
  return apiRequest<ManagedUser>(`${BASE}/${id}`, {
    method: "PATCH",
    body: { role },
    token,
  });
}

export function updateProfile(
  input: { name?: string; image?: string; phone?: string; address?: string },
  token: string
) {
  return apiRequest<ManagedUser>(`${BASE}/me`, {
    method: "PATCH",
    body: input,
    token,
  });
}

export function fetchAdminStats(token: string) {
  return apiRequest<AdminStats>(`${BASE}/stats/admin`, { token });
}

export function fetchSellerStats(token: string) {
  return apiRequest<SellerStats>(`${BASE}/stats/seller`, { token });
}
