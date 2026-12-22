<script setup lang="ts">
import { PERMISSIONS } from '@andon/shared';

import type { TableColumn } from '@/components/ui/table';
import CrudPage from '@/modules/masterdata/components/CrudPage.vue';
import type { CrudPageProps } from '@/modules/masterdata/types';
import { useAuthStore } from '@/stores/auth';

import { activeBadge, formatNumber } from './format';

const auth = useAuthStore();

const columns: TableColumn[] = [
  { key: 'code', label: 'Shift Number' },
  { key: 'name', label: 'Shift Name' },
  { key: 'area', label: 'Area Name' },
  { key: 'description', label: 'Shift Type' },
  { key: 'startTime', label: 'Start' },
  { key: 'endTime', label: 'End' },
  { key: 'plannedMinutes', label: 'Planned (min)', align: 'right', cell: (row) => formatNumber(row.plannedMinutes, 0) },
  { key: 'isActive', label: 'Enabled', cell: activeBadge },
];

const config: CrudPageProps = {
  title: 'Shift Production',
  description: 'Shift production master from the portal. Shift windows drive planned production time for OEE availability.',
  resource: 'shifts',
  columns,
  defaultSortBy: 'code',
  canWrite: auth.hasPermission(PERMISSIONS.MASTERDATA_WRITE),
  createLabel: 'New shift production',
  fields: [
    { key: 'code', label: 'Shift Number', type: 'text', required: true, createOnly: true, placeholder: 'SHIFT-1' },
    { key: 'name', label: 'Shift Name', type: 'text', required: true, placeholder: 'Day Shift' },
    { key: 'area', label: 'Area Name', type: 'text', placeholder: 'JMP RR WAREHOUSE' },
    { key: 'description', label: 'Shift Type', type: 'text', placeholder: 'Regular Shift' },
    { key: 'startTime', label: 'Start time', type: 'text', required: true, placeholder: '08:15', hint: '24-hour HH:MM.' },
    { key: 'endTime', label: 'End time', type: 'text', required: true, placeholder: '16:15', hint: '24-hour HH:MM.' },
    {
      key: 'plannedMinutes',
      label: 'Planned minutes',
      type: 'number',
      step: '1',
      min: 1,
      max: 1440,
      defaultValue: 480,
      hint: 'Net of breaks; defaults to 480.',
    },
    { key: 'isActive', label: 'Shift is enabled', type: 'checkbox', defaultValue: true },
  ],
};
</script>

<template>
  <CrudPage v-bind="config" />
</template>
