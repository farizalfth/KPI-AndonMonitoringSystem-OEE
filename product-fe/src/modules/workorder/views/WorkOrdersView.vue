<script setup lang="ts">
import { PERMISSIONS, WORK_ORDER_PERIOD_TYPES, WORK_ORDER_STATUSES } from '@andon/shared';

import { computed } from 'vue';
import type { TableColumn } from '@/components/ui/table';
import { t } from '@/i18n';
import CrudPage from '@/modules/masterdata/components/CrudPage.vue';
import type { CrudPageProps } from '@/modules/masterdata/types';
import {
  formatDate,
  formatNumber,
  refCell,
  statusTextBadge,
  todayInput,
} from '@/modules/masterdata/views/format';
import { useAuthStore } from '@/stores/auth';

const auth = useAuthStore();

const columns = computed<TableColumn[]>(() => [
  { key: 'code', label: t('Code') },
  { key: 'itemId', label: t('Item'), cell: refCell('/items', 'itemId') },
  { key: 'machineId', label: t('Machine'), cell: refCell('/machines', 'machineId') },
  { key: 'shiftId', label: t('Shift'), cell: refCell('/shifts', 'shiftId', 'name') },
  {
    key: 'periodStart',
    label: t('Period'),
    cell: (row) => `${formatDate(row.periodStart)} → ${formatDate(row.periodEnd)}`,
  },
  { key: 'targetQty', label: t('Target'), align: 'right', cell: (row) => formatNumber(row.targetQty, 0) },
  { key: 'actualQty', label: t('Actual'), align: 'right', cell: (row) => formatNumber(row.actualQty, 0) },
  { key: 'status', label: t('Status'), cell: statusTextBadge('status') },
]);

const config = computed<CrudPageProps>(() => ({
  title: t('Work Orders'),
  description: t(
    'Planned production orders per machine, item and shift. Runs on in-browser demo data until the work order API lands.',
  ),
  resource: 'work-orders',
  columns: columns.value,
  defaultSortBy: 'code',
  canWrite: auth.hasPermission(PERMISSIONS.WORKORDER_WRITE),
  createLabel: t('New work order'),
  fields: [
    { key: 'code', label: t('Code'), type: 'text', required: true, createOnly: true, placeholder: 'WO-001' },
    {
      key: 'periodType',
      label: t('Period type'),
      type: 'select',
      required: true,
      defaultValue: 'DAILY',
      options: WORK_ORDER_PERIOD_TYPES.map((value) => ({ value, label: value })),
      hint: t('DAILY covers one day, MONTHLY the whole calendar month.'),
    },
    { key: 'periodStart', label: t('Period start'), type: 'date', required: true, defaultValue: todayInput() },
    { key: 'periodEnd', label: t('Period end'), type: 'date', required: true, defaultValue: todayInput() },
    {
      key: 'machineId',
      label: t('Machine'),
      type: 'select',
      required: true,
      optionsSource: { path: '/machines', labelKey: 'code', valueKey: 'id' },
    },
    {
      key: 'itemId',
      label: t('Item'),
      type: 'select',
      required: true,
      optionsSource: { path: '/items', labelKey: 'code', valueKey: 'id' },
    },
    {
      key: 'shiftId',
      label: t('Shift'),
      type: 'select',
      required: true,
      optionsSource: { path: '/shifts', labelKey: 'name', valueKey: 'id' },
    },
    { key: 'targetQty', label: t('Target quantity'), type: 'number', required: true, step: '1', min: 0, defaultValue: 0 },
    {
      key: 'actualQty',
      label: t('Actual quantity'),
      type: 'number',
      step: '1',
      min: 0,
      defaultValue: 0,
      hint: t('Normally written by the operator playground.'),
    },
    {
      key: 'status',
      label: t('Status'),
      type: 'select',
      required: true,
      defaultValue: 'DRAFT',
      options: WORK_ORDER_STATUSES.map((value) => ({ value, label: value.replace(/_/g, ' ') })),
    },
    { key: 'notes', label: t('Notes'), type: 'textarea' },
  ],
}));
</script>

<template>
  <CrudPage v-bind="config" />
</template>
