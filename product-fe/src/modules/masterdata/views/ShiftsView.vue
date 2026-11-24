<script setup lang="ts">
import { PERMISSIONS } from '@andon/shared';

import { computed } from 'vue';
import type { TableColumn } from '@/components/ui/table';
import { t } from '@/i18n';
import CrudPage from '@/modules/masterdata/components/CrudPage.vue';
import type { CrudPageProps } from '@/modules/masterdata/types';
import { useAuthStore } from '@/stores/auth';

import { activeBadge, formatNumber } from './format';

const auth = useAuthStore();

const columns = computed<TableColumn[]>(() => [
  { key: 'code', label: t('Code') },
  { key: 'name', label: t('Name') },
  { key: 'startTime', label: t('Start') },
  { key: 'endTime', label: t('End') },
  { key: 'plannedMinutes', label: t('Planned (min)'), align: 'right', cell: (row) => formatNumber(row.plannedMinutes, 0) },
  { key: 'isActive', label: t('Enabled'), cell: activeBadge },
]);

const config = computed<CrudPageProps>(() => ({
  title: t('Shifts'),
  description: t('Shift windows drive planned production time, which is the denominator of OEE availability.'),
  resource: 'shifts',
  columns: columns.value,
  defaultSortBy: 'code',
  canWrite: auth.hasPermission(PERMISSIONS.MASTERDATA_WRITE),
  createLabel: t('New shift'),
  fields: [
    { key: 'code', label: t('Code'), type: 'text', required: true, createOnly: true, placeholder: 'SHIFT-B' },
    { key: 'name', label: t('Name'), type: 'text', required: true, placeholder: 'Shift B' },
    { key: 'startTime', label: t('Start time'), type: 'text', required: true, placeholder: '14:00', hint: t('24-hour HH:MM.') },
    { key: 'endTime', label: t('End time'), type: 'text', required: true, placeholder: '22:00', hint: t('24-hour HH:MM.') },
    {
      key: 'plannedMinutes',
      label: t('Planned minutes'),
      type: 'number',
      step: '1',
      min: 1,
      max: 1440,
      defaultValue: 480,
      hint: t('Net of breaks; defaults to 480.'),
    },
    { key: 'description', label: t('Description'), type: 'textarea' },
    { key: 'isActive', label: t('Shift is enabled'), type: 'checkbox', defaultValue: true },
  ],
}));
</script>

<template>
  <CrudPage v-bind="config" />
</template>
