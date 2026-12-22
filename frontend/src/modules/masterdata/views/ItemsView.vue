<script setup lang="ts">
import { PERMISSIONS } from '@andon/shared';

import type { TableColumn } from '@/components/ui/table';
import CrudPage from '@/modules/masterdata/components/CrudPage.vue';
import type { CrudPageProps } from '@/modules/masterdata/types';
import { useAuthStore } from '@/stores/auth';

import { activeBadge, formatNumber } from './format';

const auth = useAuthStore();

const columns: TableColumn[] = [
  { key: 'code', label: 'Material Number' },
  { key: 'name', label: 'Material Name' },
  { key: 'category', label: 'Material Category' },
  { key: 'unit', label: 'UOM' },
  { key: 'standardCycleTime', label: 'Standard cycle (s)', align: 'right', cell: (row) => formatNumber(row.standardCycleTime) },
  { key: 'isActive', label: 'Enabled', cell: activeBadge },
];

const config: CrudPageProps = {
  title: 'Material Production',
  description: 'Material production master imported from the portal database.',
  resource: 'items',
  columns,
  defaultSortBy: 'code',
  canWrite: auth.hasPermission(PERMISSIONS.MASTERDATA_WRITE),
  createLabel: 'New material production',
  fields: [
    { key: 'code', label: 'Material Number', type: 'text', required: true, createOnly: true, placeholder: 'B028-045225' },
    { key: 'name', label: 'Material Name', type: 'text', required: true, placeholder: 'MODULE REPAIR T3N' },
    { key: 'category', label: 'Material Category', type: 'text', placeholder: 'T3N' },
    { key: 'unit', label: 'UOM', type: 'text', required: true, defaultValue: 'PCS', placeholder: 'PCS' },
    {
      key: 'standardCycleTime',
      label: 'Standard cycle time (seconds)',
      type: 'number',
      step: '0.01',
      min: 0,
      hint: 'Used as the OEE availability/performance baseline when no setup overrides it.',
    },
    { key: 'description', label: 'Description', type: 'textarea' },
    { key: 'isActive', label: 'Item is enabled', type: 'checkbox', defaultValue: true },
  ],
};
</script>

<template>
  <CrudPage v-bind="config" />
</template>
