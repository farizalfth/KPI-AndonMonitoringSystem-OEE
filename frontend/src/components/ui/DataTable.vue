<script setup lang="ts">
import type { PaginationMeta } from '@andon/shared';

import BasePagination from '@/components/ui/BasePagination.vue';
import type { TableColumn } from '@/components/ui/table';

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
  { loading: false, error: null, emptyText: 'No records found.', canWrite: false, rowKey: 'id' },
);

const emit = defineEmits<{
  'update:limit': [number];
  page: [number];
  edit: [Record<string, unknown>];
  remove: [Record<string, unknown>];
}>();
</script>

<template>
  <div class="card overflow-hidden">
    <p v-if="error" class="border-b border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
      {{ error }}
    </p>

    <div class="overflow-x-auto">
      <table class="data-table">
        <thead>
          <tr>
            <th
              v-for="column in props.columns"
              :key="column.key"
              :class="{
                'text-right': column.align === 'right',
                'text-center': column.align === 'center',
                'text-left': !column.align || column.align === 'left',
              }"
              :style="column.width ? { width: column.width } : undefined"
            >
              {{ column.label }}
            </th>
            <th v-if="canWrite" class="text-right">Actions</th>
          </tr>
        </thead>

        <tbody>
          <tr v-if="loading">
            <td :colspan="props.columns.length + (canWrite ? 1 : 0)" class="empty-cell">Loading…</td>
          </tr>
          <tr v-else-if="rows.length === 0">
            <td :colspan="props.columns.length + (canWrite ? 1 : 0)" class="empty-cell">{{ emptyText }}</td>
          </tr>
          <tr v-for="row in rows" v-else :key="String(row[rowKey])" class="data-row">
            <td
              v-for="column in props.columns"
              :key="column.key"
              class="table-cell"
              :class="{
                'text-right': column.align === 'right',
                'text-center': column.align === 'center',
              }"
            >
              <component :is="column.cell?.(row)" v-if="column.cell" />
              <template v-else>{{ row[column.key] ?? '—' }}</template>
            </td>
            <td v-if="canWrite" class="table-cell text-right">
              <div class="row-actions">
                <button class="action-btn" type="button" @click="emit('edit', row)">Edit</button>
                <button class="action-btn danger" type="button" @click="emit('remove', row)">Delete</button>
              </div>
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

<style scoped>
.data-table { border-collapse: collapse; width: 100%; font-size: 12.5px; }
th {
  background: var(--panel); color: var(--sub); font-weight: 700; font-size: 10.5px;
  letter-spacing: .4px; text-transform: uppercase; padding: 10px 12px;
  border-bottom: 1px solid var(--line); white-space: nowrap;
}
td { padding: 10px 12px; border-bottom: 1px solid var(--line); white-space: nowrap; color: var(--ink); }
.data-row:hover td { background: var(--panel); }
tbody tr:last-child td { border-bottom: none; }
.empty-cell { padding: 28px 16px; text-align: center; color: var(--sub); font-size: 13px; }
.row-actions { display: inline-flex; gap: 6px; justify-content: flex-end; }
.action-btn {
  padding: 6px 10px; font-size: 12px; font-weight: 700; border-radius: 9px;
  border: 1px solid var(--line); background: var(--card); color: var(--ink); cursor: pointer;
}
.action-btn:hover { border-color: var(--accent); color: var(--accent-ink); }
.action-btn.danger:hover { border-color: var(--bad); color: var(--bad); }
</style>
