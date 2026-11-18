import type { Request, Response } from 'express';

import type { DashboardQuery } from '@andon/shared';

import { validatedQuery } from '../../middleware/validate';
import type { dashboardQuerySchema } from './reporting.schemas';
import {
  getAndonDashboard,
  getAnalyticsDashboard,
  getLiveOee,
  getPerformanceDashboard,
  getRoleHome,
} from './reporting.service';

function filters(res: Response): DashboardQuery {
  return validatedQuery<typeof dashboardQuerySchema>(res);
}

export async function homeHandler(req: Request, res: Response): Promise<void> {
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({ success: true, data: await getRoleHome(req.auth!.role, filters(res)) });
}

export async function performanceHandler(_req: Request, res: Response): Promise<void> {
  res.status(200).json({ success: true, data: await getPerformanceDashboard(filters(res)) });
}

export async function andonHandler(_req: Request, res: Response): Promise<void> {
  res.status(200).json({ success: true, data: await getAndonDashboard(filters(res)) });
}

export async function analyticsHandler(_req: Request, res: Response): Promise<void> {
  res.status(200).json({ success: true, data: await getAnalyticsDashboard(filters(res)) });
}

export async function liveOeeHandler(_req: Request, res: Response): Promise<void> {
  res.status(200).json({ success: true, data: await getLiveOee(filters(res)) });
}
