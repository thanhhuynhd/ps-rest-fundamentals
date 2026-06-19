import express, { NextFunction, Request, Response } from "express";
import { assetIdSchema, assetQuerySchema, dashboardIdSchema } from "./nlyte.types";
import * as nlyteService from "./nlyte.service";

export const nlyteRouter = express.Router();

// GET /api/nlyte/dashboards
nlyteRouter.get("/dashboards", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const dashboards = await nlyteService.getDashboards();
    res.json(dashboards);
  } catch (error) {
    next(error);
  }
});

// GET /api/nlyte/dashboards/:dashboardId
nlyteRouter.get(
  "/dashboards/:dashboardId",
  async (req: Request, res: Response, next: NextFunction) => {
    const result = dashboardIdSchema.safeParse({ params: req.params });
    if (!result.success) {
      return res.status(400).json({ error: "Invalid dashboard ID" });
    }
    try {
      const dashboard = await nlyteService.getDashboard(result.data.params.dashboardId);
      res.json(dashboard);
    } catch (error) {
      next(error);
    }
  }
);

// GET /api/nlyte/assets
nlyteRouter.get("/assets", async (req: Request, res: Response, next: NextFunction) => {
  const result = assetQuerySchema.safeParse({ query: req.query });
  if (!result.success) {
    return res.status(400).json({ error: "Invalid query parameters", details: result.error.flatten() });
  }
  try {
    const { page, pageSize, assetType, status } = result.data.query;
    const assets = await nlyteService.getAssets(page, pageSize, assetType, status);
    res.json(assets);
  } catch (error) {
    next(error);
  }
});

// GET /api/nlyte/assets/:assetId
nlyteRouter.get(
  "/assets/:assetId",
  async (req: Request, res: Response, next: NextFunction) => {
    const result = assetIdSchema.safeParse({ params: req.params });
    if (!result.success) {
      return res.status(400).json({ error: "Invalid asset ID" });
    }
    try {
      const asset = await nlyteService.getAsset(result.data.params.assetId);
      res.json(asset);
    } catch (error) {
      next(error);
    }
  }
);

// GET /api/nlyte/power
nlyteRouter.get("/power", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const power = await nlyteService.getPowerSummary();
    res.json(power);
  } catch (error) {
    next(error);
  }
});

// GET /api/nlyte/cooling
nlyteRouter.get("/cooling", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const cooling = await nlyteService.getCoolingSummary();
    res.json(cooling);
  } catch (error) {
    next(error);
  }
});

// GET /api/nlyte/capacity
nlyteRouter.get("/capacity", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const capacity = await nlyteService.getCapacitySummary();
    res.json(capacity);
  } catch (error) {
    next(error);
  }
});
