<script setup lang="ts">
import { PERMISSIONS } from '@andon/shared';

import { computed } from 'vue';
import type { TableColumn } from '@/components/ui/table';
import { t } from '@/i18n';
import CrudPage from '@/modules/masterdata/components/CrudPage.vue';
import type { CrudPageProps } from '@/modules/masterdata/types';
import {
  formatDateTime,
  nowInput,
  refCell,
  statusTextBadge,
} from '@/modules/masterdata/views/format';
import { useAuthStore } from '@/stores/auth';

const auth = useAuthStore();

const LEVELS = ['INFO', 'WARNING', 'STOP'];
const STATES = ['OPEN', 'ACKNOWLEDGED', 'RESOLVED'];

const columns = computed<TableColumn[]>(() => [
  { key: 'startedAt', label: t('Started'), cell: (row) => formatDateTime(row.startedAt) },
  { key: 'machineId', label: t('Machine'), cell: refCell('/machines', 'machineId') },
  { key: 'level', label: t('Level'), cell: statusTextBadge('level') },
  { key: 'message', label: t('Message') },
  {
    key: 'abnormalityId',
    label: t('Reason'),
    cell: refCell('/abnormalities', 'abnormalityId', 'name'),
  },
  { key: 'status', label: t('State'), cell: statusTextBadge('status') },
  { key: 'resolvedAt', label: t('Resolved'), cell: (row) => formatDateTime(row.resolvedAt) },
]);

const config = computed<CrudPageProps>(() => ({
  title: t('Andon Monitoring'),
  description: t(
    'Andon events raised by the shop floor: acknowledge and resolve them here. Data is dummy and stored in this browser until the realtime board arrives.',
  ),
  resource: 'andon-events',
  columns: columns.value,
  defaultSortBy: 'startedAt',
  defaultSortOrder: 'desc',
  canWrite: auth.hasPermission(PERMISSIONS.ANDON_VIEW),
  createLabel: t('Raise event'),
  fields: [
    { key: 'startedAt', label: t('Started at'), type: 'datetime', required: true, defaultValue: nowInput() },
    {
      key: 'machineId',
      label: t('Machine'),
      type: 'select',
      required: true,
      optionsSource: { path: '/machines', labelKey: 'code', valueKey: 'id' },
    },
    {
      key: 'level',
      label: t('Level'),
      type: 'select',
      required: true,
      defaultValue: 'WARNING',
      options: LEVELS.map((value) => ({ value, label: value })),
      hint: t('STOP holds the line, WARNING asks for support, INFO is informational.'),
    },
    {
      key: 'message',
      label: t('Message'),
      type: 'text',
      required: true,
      placeholder: t('Machine stopped — mould change'),
    },
    {
      key: 'abnormalityId',
      label: t('Abnormality reason'),
      type: 'select',
      optionsSource: { path: '/abnormalities', labelKey: 'name', valueKey: 'id' },
    },
    {
      key: 'status',
      label: t('State'),
      type: 'select',
      required: true,
      defaultValue: 'OPEN',
      options: STATES.map((value) => ({ value, label: value.replace(/_/g, ' ') })),
    },
    { key: 'resolvedAt', label: t('Resolved at'), type: 'datetime', hint: t('Leave empty while the event is open.') },
  ],
}));
</script>

<template>
  <CrudPage v-bind="config" />
</template>
