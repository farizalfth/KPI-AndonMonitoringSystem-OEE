<script setup lang="ts">
import { PERMISSIONS } from '@andon/shared';

import { computed } from 'vue';
import type { TableColumn } from '@/components/ui/table';
import { t } from '@/i18n';
import CrudPage from '@/modules/masterdata/components/CrudPage.vue';
import type { CrudPageProps } from '@/modules/masterdata/types';
import { useAuthStore } from '@/stores/auth';

import { activeBadge, formatNumber, refCell } from './format';

const auth = useAuthStore();

const columns = computed<TableColumn[]>(() => [
  { key: 'code', label: t('Code') },
  { key: 'name', label: t('Name') },
  { key: 'itemId', label: t('Item'), cell: refCell('/items', 'itemId') },
  { key: 'machineId', label: t('Machine'), cell: refCell('/machines', 'machineId') },
  { key: 'setupMinutes', label: t('Setup (min)'), align: 'right', cell: (row) => formatNumber(row.setupMinutes, 0) },
  { key: 'isActive', label: t('Enabled'), cell: activeBadge },
]);

const config = computed<CrudPageProps>(() => ({
  title: t('Production Setups'),
  description: t('Machine + item + shift combinations the operator module offers when starting a work order.'),
  resource: 'production-setups',
  columns: columns.value,
  defaultSortBy: 'code',
  canWrite: auth.hasPermission(PERMISSIONS.MASTERDATA_WRITE),
  createLabel: t('New setup'),
  fields: [
    { key: 'code', label: t('Code'), type: 'text', required: true, createOnly: true, placeholder: 'SET-1001' },
    { key: 'name', label: t('Name'), type: 'text', required: true, placeholder: 'Line 1 · Bottle 500ml' },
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
    { key: 'setupMinutes', label: t('Setup minutes'), type: 'number', step: '1', min: 0, max: 1440, defaultValue: 0 },
    { key: 'description', label: t('Description'), type: 'textarea' },
    { key: 'isActive', label: t('Setup is enabled'), type: 'checkbox', defaultValue: true },
  ],
}));
</script>

<template>
  <CrudPage v-bind="config" />
</template>
