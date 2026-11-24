<script setup lang="ts">
import type { PaginationMeta } from '@andon/shared';
import { h, isVNode } from 'vue';

import BasePagination from '@/components/ui/BasePagination.vue';
import type { TableColumn } from '@/components/ui/table';
import { t } from '@/i18n';

const props = withDefaults(
  defineProps<{
    rows: Array<Record<string, unknown>>;
    columns: TableColumn[];
    meta: PaginationMeta | null;
    limit: number;
    loading?: boolean;
    error?: string | null;
    emptyText?: string;
    canWrite?: boolean;
    rowKey?: string;
  }>(),
  { loading: false, error: null, emptyText: '', canWrite: false, rowKey: 'id' },
);

const emit = defineEmits<{
  'update:limit': [number];
  page: [number];
  edit: [Record<string, unknown>];
  remove: [Record<string, unknown>];
}>();

function cellRenderer(column: TableColumn, row: Record<string, unknown>) {
  return () => {
    const value = column.cell ? column.cell(row) : (row[column.key] ?? '—');
    return isVNode(value) ? value : h('span', String(value));
  };
}
</script>

<template>
  <div class="card overflow-hidden">
    <p v-if="error" class="error-surface border-b px-4 py-2 text-sm">
      {{ error }}
    </p>

    <div class="overflow-x-auto">
      <table class="min-w-full divide-y divide-[color:var(--line)]">
        <thead class="surface-muted">
          <tr>
            <th
              v-for="column in props.columns"
              :key="column.key"
              class="px-4 py-2.5 text-xs font-semibold uppercase tracking-wide text-muted"
              :class="{
                'text-right': column.align === 'right',
                'text-center': column.align === 'center',
              }"
              :style="column.width ? { width: column.width } : undefined"
            >
              {{ column.label }}
            </th>
            <th v-if="canWrite" class="px-4 py-2.5 text-right text-xs font-semibold uppercase tracking-wide text-muted">
              {{ t('Actions') }}
            </th>
          </tr>
        </thead>

        <tbody class="surface divide-y divide-[color:var(--line)]">
          <tr v-if="loading">
            <td :colspan="props.columns.length + (canWrite ? 1 : 0)" class="px-4 py-8 text-center text-sm text-muted">
              {{ t('Loading…') }}
            </td>
          </tr>
          <tr v-else-if="rows.length === 0">
            <td :colspan="props.columns.length + (canWrite ? 1 : 0)" class="px-4 py-8 text-center text-sm text-muted">
              {{ t(emptyText || 'No records found.') }}
            </td>
          </tr>
          <tr v-for="row in rows" v-else :key="String(row[rowKey])" class="row-hover">
            <td
              v-for="column in props.columns"
              :key="column.key"
              class="table-cell"
              :class="{
                'text-right': column.align === 'right',
                'text-center': column.align === 'center',
              }"
            >
              <component :is="cellRenderer(column, row)" />
            </td>
            <td v-if="canWrite" class="table-cell text-right">
              <button class="btn-secondary px-2 py-1 text-xs" type="button" @click="emit('edit', row)">{{ t('Edit') }}</button>
              <button class="btn-danger ml-2 px-2 py-1 text-xs" type="button" @click="emit('remove', row)">{{ t('Delete') }}</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <BasePagination
      v-if="!loading && rows.length > 0"
      :meta="meta"
      :limit="limit"
      @update:limit="emit('update:limit', $event)"
      @change="emit('page', $event)"
    />
  </div>
</template>
