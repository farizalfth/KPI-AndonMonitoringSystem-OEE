<script setup lang="ts">
import { PERMISSIONS } from '@andon/shared';

import type { TableColumn } from '@/components/ui/table';
import CrudPage from '@/modules/masterdata/components/CrudPage.vue';
import type { CrudPageProps } from '@/modules/masterdata/types';
import { useAuthStore } from '@/stores/auth';

import { activeBadge, formatNumber, statusBadge } from './format';

const auth = useAuthStore();

const columns: TableColumn[] = [
  { key: 'code', label: 'Machine Number' },
  { key: 'name', label: 'Machine Name' },
  { key: 'area', label: 'Area Name' },
  { key: 'defaultCycleTime', label: 'Default cycle (s)', align: 'right', cell: (row) => formatNumber(row.defaultCycleTime) },
  { key: 'status', label: 'Live status', cell: statusBadge },
  { key: 'isActive', label: 'Enabled', cell: activeBadge },
];

const config: CrudPageProps = {
  title: 'Machine',
  description: 'Machine master referenced by work orders and production logs. Status is written by the operator module.',
  resource: 'machines',
  columns,
  defaultSortBy: 'code',
  canWrite: auth.hasPermission(PERMISSIONS.MASTERDATA_WRITE),
  createLabel: 'New machine',
  fields: [
    { key: 'code', label: 'Machine Number', type: 'text', required: true, createOnly: true, placeholder: 'MC-004' },
    { key: 'name', label: 'Machine Name', type: 'text', required: true, placeholder: 'Injection Moulding 4' },
    { key: 'area', label: 'Area Name', type: 'text', placeholder: 'Line A' },
    {
      key: 'defaultCycleTime',
      label: 'Default cycle time (seconds)',
      type: 'number',
      step: '0.01',
      min: 0,
      hint: 'Fallback when a production setup has no ideal cycle time.',
    },
    { key: 'description', label: 'Additional Information', type: 'textarea' },
    { key: 'isActive', label: 'Machine is enabled', type: 'checkbox', defaultValue: true },
  ],
};
</script>

<template>
  <CrudPage v-bind="config" />
</template>
