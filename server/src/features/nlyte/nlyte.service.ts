import TTLCache from "@isaacs/ttlcache";
import {
  NlyteAsset,
  NlyteAuthResponse,
  NlyteCapacitySummary,
  NlyteCoolingSummary,
  NlyteDashboard,
  NlytePowerSummary,
} from "./nlyte.types";

const BASE_URL = (process.env.NLYTE_BASE_URL ?? "").replace(/\/$/, "");
const API_KEY = process.env.NLYTE_API_KEY ?? "";
const USERNAME = process.env.NLYTE_USERNAME ?? "";
const PASSWORD = process.env.NLYTE_PASSWORD ?? "";

// Cache the Bearer token for its full lifetime minus a 60-second safety buffer
const tokenCache = new TTLCache<"token", string>({ max: 1 });

async function getBearerToken(): Promise<string> {
  const cached = tokenCache.get("token");
  if (cached) return cached;

  const response = await fetch(`${BASE_URL}/api/v1/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: USERNAME, password: PASSWORD }),
  });

  if (!response.ok) {
    throw new Error(`Nlyte authentication failed: ${response.status} ${response.statusText}`);
  }

  const auth = (await response.json()) as NlyteAuthResponse;
  const ttlMs = (auth.expires_in - 60) * 1000;
  tokenCache.set("token", auth.access_token, { ttl: ttlMs });
  return auth.access_token;
}

async function authHeaders(): Promise<Record<string, string>> {
  if (API_KEY) {
    return { "X-Api-Key": API_KEY, Accept: "application/json" };
  }
  const token = await getBearerToken();
  return { Authorization: `Bearer ${token}`, Accept: "application/json" };
}

async function nlyteGet<T>(path: string): Promise<T> {
  const headers = await authHeaders();
  const response = await fetch(`${BASE_URL}${path}`, { headers });

  if (!response.ok) {
    throw new Error(`Nlyte API error ${response.status} at ${path}`);
  }

  return response.json() as Promise<T>;
}

export function getDashboards(): Promise<NlyteDashboard[]> {
  return nlyteGet<NlyteDashboard[]>("/api/v1/dashboards");
}

export function getDashboard(dashboardId: string): Promise<NlyteDashboard> {
  return nlyteGet<NlyteDashboard>(`/api/v1/dashboards/${encodeURIComponent(dashboardId)}`);
}

export function getAssets(
  page = 0,
  pageSize = 25,
  assetType?: string,
  status?: string
): Promise<NlyteAsset[]> {
  const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
  if (assetType) params.set("assetType", assetType);
  if (status) params.set("status", status);
  return nlyteGet<NlyteAsset[]>(`/api/v1/assets?${params}`);
}

export function getAsset(assetId: string): Promise<NlyteAsset> {
  return nlyteGet<NlyteAsset>(`/api/v1/assets/${encodeURIComponent(assetId)}`);
}

export function getPowerSummary(): Promise<NlytePowerSummary> {
  return nlyteGet<NlytePowerSummary>("/api/v1/power/summary");
}

export function getCoolingSummary(): Promise<NlyteCoolingSummary> {
  return nlyteGet<NlyteCoolingSummary>("/api/v1/cooling/summary");
}

export function getCapacitySummary(): Promise<NlyteCapacitySummary> {
  return nlyteGet<NlyteCapacitySummary>("/api/v1/capacity/summary");
}
