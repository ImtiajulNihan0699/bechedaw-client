import { apiItems, apiRequest } from "@/lib/api-client";
import type {
  ApplicationStatus,
  SellerApplication,
  SellerApplicationStatus,
} from "@/types";

const BASE = "/api/seller-applications";

export type SellerApplicationInput = {
  shopName: string;
  description: string;
  phone: string;
  address: string;
  website?: string;
};

export function submitSellerApplication(
  input: SellerApplicationInput,
  token: string
) {
  return apiRequest<SellerApplication>(BASE, {
    method: "POST",
    body: input,
    token,
  });
}

/** The signed-in user's own applications, newest first. */
export function fetchMyApplications(
  token: string
): Promise<SellerApplication[]> {
  return apiItems<SellerApplication>(`${BASE}/me`, { token });
}

/** A compact summary of where the user stands, including whether they can sell. */
export function fetchMyApplicationStatus(token: string) {
  return apiRequest<SellerApplicationStatus>(`${BASE}/me/status`, { token });
}

export function fetchAllApplications(
  token: string,
  status?: ApplicationStatus
): Promise<SellerApplication[]> {
  return apiItems<SellerApplication>(BASE, {
    token,
    query: { status, limit: 100 },
  });
}

export function approveApplication(
  id: string,
  token: string,
  adminNote?: string
) {
  return apiRequest<SellerApplication>(`${BASE}/${id}/approve`, {
    method: "PATCH",
    body: { adminNote },
    token,
  });
}

export function rejectApplication(
  id: string,
  token: string,
  adminNote?: string
) {
  return apiRequest<SellerApplication>(`${BASE}/${id}/reject`, {
    method: "PATCH",
    body: { adminNote },
    token,
  });
}
