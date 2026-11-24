<script setup lang="ts">
import { PERMISSIONS } from '@andon/shared';

import { computed } from 'vue';
import type { TableColumn } from '@/components/ui/table';
import { t } from '@/i18n';
import CrudPage from '@/modules/masterdata/components/CrudPage.vue';
import type { CrudPageProps } from '@/modules/masterdata/types';
import { useAuthStore } from '@/stores/auth';

import { activeBadge } from './format';

const auth = useAuthStore();

const columns = computed<TableColumn[]>(() => [
  { key: 'code', label: t('Code') },
  { key: 'name', label: t('Name') },
  { key: 'defectType', label: t('Defect type') },
  { key: 'description', label: t('Description') },
  { key: 'isActive', label: t('Enabled'), cell: activeBadge },
]);

const config = computed<CrudPageProps>(() => ({
  title: t('Defects'),
  description: t('Defect codes recorded per good unit; total defects feed the OEE quality factor.'),
  resource: 'defects',
  columns: columns.value,
  defaultSortBy: 'code',
  canWrite: auth.hasPermission(PERMISSIONS.MASTERDATA_WRITE),
  createLabel: t('New defect'),
  fields: [
    { key: 'code', label: t('Code'), type: 'text', required: true, createOnly: true, placeholder: 'DEF-SCRATCH' },
    { key: 'name', label: t('Name'), type: 'text', required: true, placeholder: 'Surface scratch' },
    { key: 'defectType', label: t('Defect type'), type: 'text', placeholder: 'VISUAL' },
    { key: 'description', label: t('Description'), type: 'textarea' },
    { key: 'isActive', label: t('Defect is enabled'), type: 'checkbox', defaultValue: true },
  ],
}));
</script>

<template>
  <CrudPage v-bind="config" />
</template>
