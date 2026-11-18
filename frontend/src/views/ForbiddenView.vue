<script setup lang="ts">
import { useRouter } from 'vue-router';

import { useAuthStore } from '@/stores/auth';

const auth = useAuthStore();
const router = useRouter();
</script>

<template>
  <section class="mx-auto max-w-lg">
    <div class="card p-6 text-center">
      <p class="text-danger text-3xl font-bold">403</p>
      <h2 class="text-body mt-2 text-lg font-semibold">Access denied</h2>
      <p class="text-muted mt-2 text-sm">
        Your role
        <span class="font-semibold">{{ auth.user?.roleName ?? 'unknown' }}</span>
        does not have the permission required for this page.
      </p>
      <p class="text-muted mt-4 text-xs">
        Required: <span class="font-mono">{{ ($route.meta.permissions ?? []).join(', ') }}</span>
      </p>
      <button class="btn-primary mt-6" type="button" @click="router.push('/dashboard')">Back to dashboard</button>
    </div>
  </section>
</template>
