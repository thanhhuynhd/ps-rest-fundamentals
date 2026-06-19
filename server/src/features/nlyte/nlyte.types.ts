import { z } from "zod";

export type NlyteAuthResponse = {
  access_token: string;
  token_type: string;
  expires_in: number;
};

export type NlyteDashboardWidget = {
  widgetId: string;
  widgetName: string;
  widgetType: string;
  value: number | string;
  unit?: string;
  trend?: "up" | "down" | "stable";
};

export type NlyteDashboard = {
  dashboardId: string;
  name: string;
  description?: string;
  widgets: NlyteDashboardWidget[];
  lastUpdated: string;
};

export type NlyteAsset = {
  assetId: string;
  assetName: string;
  assetType: string;
  manufacturer?: string;
  model?: string;
  serialNumber?: string;
  locationId?: string;
  locationName?: string;
  powerUsageKw?: number;
  status: string;
};

export type NlytePowerSummary = {
  totalPowerKw: number;
  totalPowerCapacityKw: number;
  utilizationPercent: number;
  pue?: number;
};

export type NlyteCoolingSummary = {
  totalCoolingKw: number;
  totalCoolingCapacityKw: number;
  utilizationPercent: number;
};

export type NlyteCapacitySummary = {
  totalUnits: number;
  usedUnits: number;
  availableUnits: number;
  utilizationPercent: number;
};

export const assetQuerySchema = z.object({
  query: z.object({
    page: z.coerce.number().int().nonnegative().optional().default(0),
    pageSize: z.coerce.number().int().positive().max(100).optional().default(25),
    assetType: z.string().optional(),
    status: z.string().optional(),
  }),
});

export const dashboardIdSchema = z.object({
  params: z.object({ dashboardId: z.string().min(1) }),
});

export const assetIdSchema = z.object({
  params: z.object({ assetId: z.string().min(1) }),
});
