<script setup lang="ts">
import { PERMISSIONS, ROLE_CODES } from '@andon/shared';

import { computed } from 'vue';
import type { TableColumn } from '@/components/ui/table';
import { t } from '@/i18n';
import CrudPage from '@/modules/masterdata/components/CrudPage.vue';
import type { CrudPageProps } from '@/modules/masterdata/types';
import { useAuthStore } from '@/stores/auth';

import { formatDateTime } from './format';

const auth = useAuthStore();

const columns = computed<TableColumn[]>(() => [
  { key: 'code', label: t('Code') },
  { key: 'name', label: t('Name') },
  { key: 'baseRole', label: t('Base role'), cell: (row) => row.baseRole ?? '—' },
  { key: 'description', label: t('Description') },
  { key: 'createdAt', label: t('Created'), cell: (row) => formatDateTime(row.createdAt) },
]);

const config = computed<CrudPageProps>(() => ({
  title: t('Roles'),
  description: t('Roles map to the permission matrix in @andon/shared. The code cannot be changed after creation.'),
  resource: 'roles',
  columns: columns.value,
  defaultSortBy: 'code',
  canWrite: auth.hasPermission(PERMISSIONS.MASTERDATA_WRITE),
  createLabel: t('New role'),
  fields: [
    {
      key: 'code',
      label: t('Code'),
      type: 'text',
      required: true,
      createOnly: true,
      placeholder: 'QUALITY_INSPECTOR',
      hint: t('Letters, numbers and underscore; stored uppercase.'),
    },
    { key: 'name', label: t('Name'), type: 'text', required: true, placeholder: 'Quality Inspector' },
    {
      key: 'baseRole',
      label: t('Base role'),
      type: 'select',
      placeholder: t('No base role (no permissions)'),
      options: ROLE_CODES.map((code) => ({ value: code, label: code })),
      hint: t('Inherits the permission set of the selected base role.'),
    },
    { key: 'description', label: t('Description'), type: 'textarea' },
  ],
}));
</script>

<template>
  <CrudPage v-bind="config" />
</template>
