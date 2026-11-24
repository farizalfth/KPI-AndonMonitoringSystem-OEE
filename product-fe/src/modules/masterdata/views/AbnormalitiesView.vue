<script setup lang="ts">
import { ABNORMALITY_CATEGORIES, PERMISSIONS } from '@andon/shared';

import { computed } from 'vue';
import type { TableColumn } from '@/components/ui/table';
import { t } from '@/i18n';
import CrudPage from '@/modules/masterdata/components/CrudPage.vue';
import type { CrudPageProps } from '@/modules/masterdata/types';
import { useAuthStore } from '@/stores/auth';

import { activeBadge, formatNumber, plannedBadge } from './format';

const auth = useAuthStore();

const columns = computed<TableColumn[]>(() => [
  { key: 'code', label: t('Code') },
  { key: 'name', label: t('Name') },
  { key: 'category', label: t('Category') },
  { key: 'isPlanned', label: t('Planned'), cell: plannedBadge },
  { key: 'defaultDurationMinutes', label: t('Default (min)'), align: 'right', cell: (row) => formatNumber(row.defaultDurationMinutes, 0) },
  { key: 'isActive', label: t('Enabled'), cell: activeBadge },
]);

const config = computed<CrudPageProps>(() => ({
  title: t('Abnormalities'),
  description: t('Reason codes used by the operator module when reporting downtime. Unplanned entries stop the machine.'),
  resource: 'abnormalities',
  columns: columns.value,
  defaultSortBy: 'code',
  canWrite: auth.hasPermission(PERMISSIONS.MASTERDATA_WRITE),
  createLabel: t('New abnormality'),
  fields: [
    { key: 'code', label: t('Code'), type: 'text', required: true, createOnly: true, placeholder: 'ABN-MATL' },
    { key: 'name', label: t('Name'), type: 'text', required: true, placeholder: 'Material starvation' },
    {
      key: 'category',
      label: t('Category'),
      type: 'select',
      required: true,
      defaultValue: 'OTHER',
      options: ABNORMALITY_CATEGORIES.map((value) => ({ value, label: value })),
    },
    { key: 'isPlanned', label: t('Planned downtime'), type: 'checkbox', defaultValue: false },
    {
      key: 'defaultDurationMinutes',
      label: t('Default duration (minutes)'),
      type: 'number',
      step: '1',
      min: 1,
      max: 1440,
      hint: t('Pre-filled in the operator downtime form.'),
    },
    { key: 'description', label: t('Description'), type: 'textarea' },
    { key: 'isActive', label: t('Reason is enabled'), type: 'checkbox', defaultValue: true },
  ],
}));
</script>

<template>
  <CrudPage v-bind="config" />
</template>
