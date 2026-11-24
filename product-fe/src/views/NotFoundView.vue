<script setup lang="ts">
import { useRouter } from 'vue-router';

import { t } from '@/i18n';

const router = useRouter();
</script>

<template>
  <div class="flex min-h-screen items-center justify-center px-4" style="background: var(--bg)">
    <div class="card max-w-md p-6 text-center">
      <p class="text-muted text-3xl font-bold">404</p>
      <h2 class="text-body mt-2 text-lg font-semibold">{{ t('Page not found') }}</h2>
      <p class="text-muted mt-2 text-sm">{{ t('The page you requested does not exist or has been moved.') }}</p>
      <button class="btn-primary mt-6" type="button" @click="router.push('/')">{{ t('Go home') }}</button>
    </div>
  </div>
</template>
