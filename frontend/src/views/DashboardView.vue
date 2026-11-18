<script setup lang="ts">
import { computed } from 'vue';

import AdminHomeView from '@/modules/dashboard/views/AdminHomeView.vue';
import OperatorHomeView from '@/modules/dashboard/views/OperatorHomeView.vue';
import SupervisorHomeView from '@/modules/dashboard/views/SupervisorHomeView.vue';
import { useAuthStore } from '@/stores/auth';

const auth = useAuthStore();

const currentView = computed(() => {
  if (auth.hasRole('ADMIN')) return AdminHomeView;
  if (auth.hasRole('SUPERVISOR')) return SupervisorHomeView;
  return OperatorHomeView;
});
</script>

<template>
  <component :is="currentView" />
</template>
