<script setup lang="ts">
import { PERMISSIONS } from '@andon/shared';

import { computed } from 'vue';
import type { TableColumn } from '@/components/ui/table';
import { t } from '@/i18n';
import CrudPage from '@/modules/masterdata/components/CrudPage.vue';
import type { CrudPageProps } from '@/modules/masterdata/types';
import { useAuthStore } from '@/stores/auth';

import { activeBadge, formatNumber, statusBadge } from './format';

const auth = useAuthStore();

const columns = computed<TableColumn[]>(() => [
  { key: 'code', label: t('Code') },
  { key: 'name', label: t('Name') },
  { key: 'area', label: t('Area') },
  { key: 'defaultCycleTime', label: t('Default cycle (s)'), align: 'right', cell: (row) => formatNumber(row.defaultCycleTime) },
  { key: 'status', label: t('Live status'), cell: statusBadge },
  { key: 'isActive', label: t('Enabled'), cell: activeBadge },
]);

const config = computed<CrudPageProps>(() => ({
  title: t('Machines'),
  description: t('Machines referenced by work orders and production logs. Status is written by the operator module, not here.'),
  resource: 'machines',
  columns: columns.value,
  defaultSortBy: 'code',
  canWrite: auth.hasPermission(PERMISSIONS.MASTERDATA_WRITE),
  createLabel: t('New machine'),
  fields: [
    { key: 'code', label: t('Code'), type: 'text', required: true, createOnly: true, placeholder: 'MC-004' },
    { key: 'name', label: t('Name'), type: 'text', required: true, placeholder: 'Injection Moulding 4' },
    { key: 'area', label: t('Area'), type: 'text', placeholder: 'Line A' },
    {
      key: 'defaultCycleTime',
      label: t('Default cycle time (seconds)'),
      type: 'number',
      step: '0.01',
      min: 0,
      hint: t('Fallback when a production setup has no ideal cycle time.'),
    },
    { key: 'description', label: t('Description'), type: 'textarea' },
    { key: 'isActive', label: t('Machine is enabled'), type: 'checkbox', defaultValue: true },
  ],
}));
</script>

<template>
  <CrudPage v-bind="config" />
</template>
