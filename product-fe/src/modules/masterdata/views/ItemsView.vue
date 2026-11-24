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
  { key: 'category', label: t('Category') },
  { key: 'unit', label: t('Unit') },
  { key: 'standardCycleTime', label: t('Standard cycle (s)'), align: 'right', cell: (row) => formatNumber(row.standardCycleTime) },
  { key: 'isActive', label: t('Enabled'), cell: activeBadge },
]);

const config = computed<CrudPageProps>(() => ({
  title: t('Items'),
  description: t('Finished goods and components produced on the monitored lines.'),
  resource: 'items',
  columns: columns.value,
  defaultSortBy: 'code',
  canWrite: auth.hasPermission(PERMISSIONS.MASTERDATA_WRITE),
  createLabel: t('New item'),
  fields: [
    { key: 'code', label: t('Code'), type: 'text', required: true, createOnly: true, placeholder: 'FG-1001' },
    { key: 'name', label: t('Name'), type: 'text', required: true, placeholder: 'Bottle 500ml' },
    { key: 'category', label: t('Category'), type: 'text', placeholder: 'Finished Good' },
    { key: 'unit', label: t('Unit'), type: 'text', required: true, defaultValue: 'PCS', placeholder: 'PCS' },
    {
      key: 'standardCycleTime',
      label: t('Standard cycle time (seconds)'),
      type: 'number',
      step: '0.01',
      min: 0,
      hint: t('Used as the OEE availability/performance baseline when no setup overrides it.'),
    },
    { key: 'description', label: t('Description'), type: 'textarea' },
    { key: 'isActive', label: t('Item is enabled'), type: 'checkbox', defaultValue: true },
  ],
}));
</script>

<template>
  <CrudPage v-bind="config" />
</template>
