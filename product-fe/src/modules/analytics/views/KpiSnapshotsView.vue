<script setup lang="ts">
import { PERMISSIONS } from '@andon/shared';

import { computed } from 'vue';
import type { TableColumn } from '@/components/ui/table';
import { t } from '@/i18n';
import CrudPage from '@/modules/masterdata/components/CrudPage.vue';
import type { CrudPageProps } from '@/modules/masterdata/types';
import {
  formatDate,
  formatNumber,
  percentCell,
  refCell,
  todayInput,
} from '@/modules/masterdata/views/format';
import { useAuthStore } from '@/stores/auth';

const auth = useAuthStore();

const columns = computed<TableColumn[]>(() => [
  { key: 'date', label: t('Date'), cell: (row) => formatDate(row.date) },
  { key: 'machineId', label: t('Machine'), cell: refCell('/machines', 'machineId') },
  { key: 'shiftId', label: t('Shift'), cell: refCell('/shifts', 'shiftId', 'name', 'shiftCode') },
  { key: 'availability', label: t('Availability'), align: 'right', cell: percentCell('availability') },
  { key: 'performance', label: t('Performance'), align: 'right', cell: percentCell('performance') },
  { key: 'quality', label: t('Quality'), align: 'right', cell: percentCell('quality') },
  { key: 'oee', label: t('OEE'), align: 'right', cell: percentCell('oee') },
  { key: 'outputQty', label: t('Output'), align: 'right', cell: (row) => formatNumber(row.outputQty, 0) },
  { key: 'ngQty', label: t('NG'), align: 'right', cell: (row) => formatNumber(row.ngQty, 0) },
]);

const config = computed<CrudPageProps>(() => ({
  title: t('Production Analytics'),
  description: t(
    'Daily KPI snapshots (availability × performance × quality = OEE). The rows are dummy data kept in this browser until the analytics API lands.',
  ),
  resource: 'kpi-snapshots',
  columns: columns.value,
  defaultSortBy: 'date',
  defaultSortOrder: 'desc',
  canWrite: auth.hasPermission(PERMISSIONS.ANALYTICS_VIEW),
  createLabel: t('New snapshot'),
  fields: [
    { key: 'date', label: t('Date'), type: 'date', required: true, defaultValue: todayInput() },
    {
      key: 'machineId',
      label: t('Machine'),
      type: 'select',
      required: true,
      optionsSource: { path: '/machines', labelKey: 'code', valueKey: 'id' },
    },
    {
      key: 'shiftId',
      label: t('Shift'),
      type: 'select',
      optionsSource: { path: '/shifts', labelKey: 'name', valueKey: 'id' },
    },
    {
      key: 'availability',
      label: t('Availability (%)'),
      type: 'number',
      required: true,
      step: '0.1',
      min: 0,
      max: 100,
      defaultValue: 0,
    },
    {
      key: 'performance',
      label: t('Performance (%)'),
      type: 'number',
      required: true,
      step: '0.1',
      min: 0,
      max: 100,
      defaultValue: 0,
    },
    {
      key: 'quality',
      label: t('Quality (%)'),
      type: 'number',
      required: true,
      step: '0.1',
      min: 0,
      max: 100,
      defaultValue: 0,
    },
    {
      key: 'oee',
      label: t('OEE (%)'),
      type: 'number',
      step: '0.1',
      min: 0,
      max: 100,
      defaultValue: 0,
      hint: t('Availability × Performance × Quality ÷ 10 000.'),
    },
    { key: 'outputQty', label: t('Total output'), type: 'number', step: '1', min: 0, defaultValue: 0 },
    { key: 'ngQty', label: t('NG quantity'), type: 'number', step: '1', min: 0, defaultValue: 0 },
    {
      key: 'downtimeMinutes',
      label: t('Downtime (minutes)'),
      type: 'number',
      step: '1',
      min: 0,
      defaultValue: 0,
    },
  ],
}));
</script>

<template>
  <CrudPage v-bind="config" />
</template>
