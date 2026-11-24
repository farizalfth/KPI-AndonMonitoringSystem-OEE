<script setup lang="ts">
import { EVENT_SOURCES, PERMISSIONS, PRODUCTION_EVENT_TYPES } from '@andon/shared';

import { computed } from 'vue';
import type { TableColumn } from '@/components/ui/table';
import { t } from '@/i18n';
import CrudPage from '@/modules/masterdata/components/CrudPage.vue';
import type { CrudPageProps } from '@/modules/masterdata/types';
import {
  formatDateTime,
  formatNumber,
  nowInput,
  refCell,
  statusTextBadge,
} from '@/modules/masterdata/views/format';
import { useAuthStore } from '@/stores/auth';

const auth = useAuthStore();

const columns = computed<TableColumn[]>(() => [
  { key: 'occurredAt', label: t('Occurred'), cell: (row) => formatDateTime(row.occurredAt) },
  { key: 'machineId', label: t('Machine'), cell: refCell('/machines', 'machineId') },
  {
    key: 'workOrderId',
    label: t('Work order'),
    cell: refCell('/work-orders', 'workOrderId', 'code', 'workOrderCode'),
  },
  { key: 'eventType', label: t('Event') },
  { key: 'result', label: t('Result'), cell: statusTextBadge('result') },
  { key: 'quantity', label: t('Qty'), align: 'right', cell: (row) => formatNumber(row.quantity, 0) },
  {
    key: 'cycleTimeSeconds',
    label: t('Cycle (s)'),
    align: 'right',
    cell: (row) => formatNumber(row.cycleTimeSeconds),
  },
  { key: 'source', label: t('Source') },
]);

const config = computed<CrudPageProps>(() => ({
  title: t('Operator Playground'),
  description: t(
    'Every operator action produces one production event (start shift, produce, NG, downtime). Dummy rows are kept in this browser until the production API lands.',
  ),
  resource: 'production-logs',
  columns: columns.value,
  defaultSortBy: 'occurredAt',
  canWrite: auth.hasPermission(PERMISSIONS.PRODUCTION_EXECUTE),
  createLabel: t('Log event'),
  fields: [
    { key: 'occurredAt', label: t('Occurred at'), type: 'datetime', required: true, defaultValue: nowInput() },
    {
      key: 'machineId',
      label: t('Machine'),
      type: 'select',
      required: true,
      optionsSource: { path: '/machines', labelKey: 'code', valueKey: 'id' },
    },
    {
      key: 'workOrderId',
      label: t('Work order'),
      type: 'select',
      required: true,
      optionsSource: { path: '/work-orders', labelKey: 'code', valueKey: 'id' },
    },
    {
      key: 'eventType',
      label: t('Event type'),
      type: 'select',
      required: true,
      defaultValue: 'PRODUCE',
      options: PRODUCTION_EVENT_TYPES.map((value) => ({ value, label: value.replace(/_/g, ' ') })),
    },
    {
      key: 'result',
      label: t('Shot result'),
      type: 'select',
      defaultValue: 'OK',
      options: [
        { value: 'OK', label: 'OK' },
        { value: 'NG', label: 'NG' },
      ],
      hint: t('Only meaningful for PRODUCE / NG events.'),
    },
    { key: 'quantity', label: t('Quantity'), type: 'number', step: '1', min: 0, defaultValue: 1 },
    { key: 'cycleTimeSeconds', label: t('Cycle time (seconds)'), type: 'number', step: '0.01', min: 0 },
    {
      key: 'defectId',
      label: t('Defect'),
      type: 'select',
      optionsSource: { path: '/defects', labelKey: 'code', valueKey: 'id' },
      hint: t('Required in the real NG flow.'),
    },
    {
      key: 'source',
      label: t('Source'),
      type: 'select',
      required: true,
      defaultValue: 'OPERATOR',
      options: EVENT_SOURCES.map((value) => ({ value, label: value })),
    },
  ],
}));
</script>

<template>
  <CrudPage v-bind="config" />
</template>
