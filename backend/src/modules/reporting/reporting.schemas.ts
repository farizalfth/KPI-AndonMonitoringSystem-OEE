import { z } from 'zod';

import { isoDate, uuid } from '../../lib/validation';

/** Shared query contract for the three dashboard read models. */
export const dashboardQuerySchema = z.object({
  dateFrom: isoDate.optional(),
  dateTo: isoDate.optional(),
  machineId: uuid.optional(),
  shiftId: uuid.optional(),
  itemId: uuid.optional(),
});

export type DashboardQueryInput = z.infer<typeof dashboardQuerySchema>;
