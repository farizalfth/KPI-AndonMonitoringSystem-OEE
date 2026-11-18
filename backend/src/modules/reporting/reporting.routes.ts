import { Router } from 'express';

import { PERMISSIONS } from '@andon/shared';

import { asyncHandler } from '../../lib/async-handler';
import { authenticate } from '../../middleware/auth';
import { requirePermission } from '../../middleware/rbac';
import { validate } from '../../middleware/validate';
import {
  analyticsHandler,
  andonHandler,
  homeHandler,
  liveOeeHandler,
  performanceHandler,
} from './reporting.controller';
import { dashboardQuerySchema } from './reporting.schemas';

/**
 * Dashboard read endpoints.
 *
 * `/api/dashboard/home` returns a role-aware landing payload. The remaining
 * routes follow docs/api.md and return composite view models for the
 * reference-style Performance and Andon screens.
 */
export const reportingRouter = Router();

const queryMiddleware = [authenticate, validate(dashboardQuerySchema, 'query')] as const;

reportingRouter.get(
  '/dashboard/home',
  ...queryMiddleware,
  requirePermission(PERMISSIONS.ANDON_VIEW),
  asyncHandler(homeHandler),
);
reportingRouter.get(
  '/dashboard/performance',
  ...queryMiddleware,
  requirePermission(PERMISSIONS.ANDON_VIEW),
  asyncHandler(performanceHandler),
);
reportingRouter.get(
  '/dashboard/andon',
  ...queryMiddleware,
  requirePermission(PERMISSIONS.ANDON_VIEW),
  asyncHandler(andonHandler),
);
reportingRouter.get(
  '/oee/live',
  ...queryMiddleware,
  requirePermission(PERMISSIONS.ANDON_VIEW),
  asyncHandler(liveOeeHandler),
);
reportingRouter.get(
  '/analytics/dashboard',
  ...queryMiddleware,
  requirePermission(PERMISSIONS.ANALYTICS_VIEW),
  asyncHandler(analyticsHandler),
);
