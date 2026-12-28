import { apiItems, apiRequest } from "@/lib/api-client";
import type {
  AccountStatus,
  ManagedUser,
  SellerStatus,
  UserRole,
} from "@/types";

const BASE = "/api/users";

export function fetchMyProfile(token: string): Promise<ManagedUser> {
  return apiRequest<ManagedUser>(`${BASE}/me`, { token });
}

/** Only name, image, phone and address are accepted; the rest is ignored. */
export function updateMyProfile(
  input: { name?: string; image?: string; phone?: string; address?: string },
  token: string
) {
  return apiRequest<ManagedUser>(`${BASE}/me`, {
    method: "PATCH",
    body: input,
    token,
  });
}

export function fetchUsers(
  token: string,
  query: {
    search?: string;
    role?: UserRole;
    sellerStatus?: SellerStatus;
    accountStatus?: AccountStatus;
  } = {}
): Promise<ManagedUser[]> {
  return apiItems<ManagedUser>(BASE, {
    token,
    query: { ...query, limit: 100 },
  });
}

export function updateUserRole(id: string, role: UserRole, token: string) {
  return apiRequest<ManagedUser>(`${BASE}/${id}/role`, {
    method: "PATCH",
    body: { role },
    token,
  });
}

export function updateUserAccountStatus(
  id: string,
  accountStatus: AccountStatus,
  token: string
) {
  return apiRequest<ManagedUser>(`${BASE}/${id}/status`, {
    method: "PATCH",
    body: { accountStatus },
    token,
  });
}
