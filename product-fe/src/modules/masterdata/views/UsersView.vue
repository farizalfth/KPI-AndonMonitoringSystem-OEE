<script setup lang="ts">
import { PERMISSIONS } from '@andon/shared';

import { computed } from 'vue';
import type { TableColumn } from '@/components/ui/table';
import { t } from '@/i18n';
import CrudPage from '@/modules/masterdata/components/CrudPage.vue';
import type { CrudPageProps } from '@/modules/masterdata/types';
import { useAuthStore } from '@/stores/auth';

import { activeBadge, formatDateTime } from './format';

const auth = useAuthStore();

const columns = computed<TableColumn[]>(() => [
  { key: 'email', label: t('Email') },
  { key: 'fullName', label: t('Full name') },
  { key: 'roleCode', label: t('Role') },
  { key: 'isActive', label: t('Status'), cell: activeBadge },
  { key: 'lastLoginAt', label: t('Last login'), cell: (row) => formatDateTime(row.lastLoginAt) },
]);

const config = computed<CrudPageProps>(() => ({
  title: t('Users'),
  description: t('Accounts that can sign in. Passwords are hashed with bcrypt and never returned by the API.'),
  resource: 'users',
  columns: columns.value,
  defaultSortBy: 'fullName',
  canWrite: auth.hasPermission(PERMISSIONS.USERS_MANAGE),
  createLabel: t('New user'),
  fields: [
    { key: 'email', label: t('Email'), type: 'text', required: true, placeholder: 'jane.doe@example.com' },
    { key: 'fullName', label: t('Full name'), type: 'text', required: true, placeholder: 'Jane Doe' },
    {
      key: 'roleId',
      label: t('Role'),
      type: 'select',
      required: true,
      colSpan: 2,
      optionsSource: { path: '/roles', labelKey: 'name', valueKey: 'id', params: { sortBy: 'name' } },
      hint: t('Permissions are derived from the role on every login.'),
    },
    {
      key: 'password',
      label: t('Password'),
      type: 'password',
      required: true,
      createOnly: true,
      hint: t('Minimum 8 characters. Use the edit action to reset it later.'),
    },
    { key: 'isActive', label: t('Account is active'), type: 'checkbox', defaultValue: true },
  ],
}));
</script>

<template>
  <CrudPage v-bind="config" />
</template>
