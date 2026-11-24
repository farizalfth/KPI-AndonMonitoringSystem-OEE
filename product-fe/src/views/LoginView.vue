<script setup lang="ts">
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { t } from '@/i18n';
import { ApiError } from '@/services/api-error';
import { useAuthStore } from '@/stores/auth';

const auth = useAuthStore();
const router = useRouter();
const route = useRoute();

const email = ref('');
const password = ref('');
const error = ref<string | null>(null);
const showPassword = ref(false);

const DEMO_ACCOUNTS = [
  { role: 'Administrator', email: 'admin@example.com' },
  { role: 'Supervisor', email: 'supervisor@example.com' },
  { role: 'Operator', email: 'operator@example.com' },
];

async function submit(): Promise<void> {
  error.value = null;

  if (!email.value || !password.value) {
    error.value = t('Enter both email and password.');
    return;
  }

  try {
    // Both fields are trimmed: a pasted credential often carries a leading or
    // trailing space, which would otherwise fail as "Invalid email or password".
    // The API still compares the submitted password verbatim.
    await auth.login(email.value.trim(), password.value.trim());
    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/dashboard';
    await router.replace(redirect);
  } catch (caught) {
    error.value =
      caught instanceof ApiError
        ? caught.message
        : t('Sign in failed. Check your connection and try again.');
  }
}

function useDemoAccount(demoEmail: string): void {
  email.value = demoEmail;
  password.value = 'Password123!';
}
</script>

<template>
  <div class="flex min-h-screen items-center justify-center px-4 py-10" style="background: var(--bg)">
    <div class="surface w-full max-w-4xl overflow-hidden rounded-xl shadow-2xl lg:grid lg:grid-cols-2">
      <!-- Brand panel -->
      <div class="hidden bg-slate-800 p-10 text-slate-300 lg:block">
        <div class="flex items-center gap-3">
          <span class="flex h-10 w-10 items-center justify-center rounded bg-brand-600 text-lg font-bold text-white">A</span>
          <div>
            <p class="text-sm font-semibold text-white">{{ t('Andon Monitoring System') }}</p>
            <p class="text-xs">{{ t('OEE & production analytics') }}</p>
          </div>
        </div>

        <ul class="mt-10 space-y-4 text-sm">
          <li class="flex gap-3">
            <span class="mt-1 h-2 w-2 shrink-0 rounded-full bg-emerald-400" />
            {{ t('Live machine status on the Andon board, fed by MQTT from the shop floor.') }}
          </li>
          <li class="flex gap-3">
            <span class="mt-1 h-2 w-2 shrink-0 rounded-full bg-brand-400" />
            {{ t('Availability, performance and quality calculated from one auditable log.') }}
          </li>
          <li class="flex gap-3">
            <span class="mt-1 h-2 w-2 shrink-0 rounded-full bg-amber-400" />
            {{ t('Work orders, downtime reasons and defect codes in a single source of truth.') }}
          </li>
        </ul>
      </div>

      <!-- Form panel -->
      <div class="p-8 sm:p-10">
        <h1 class="text-body text-xl font-semibold">{{ t('Sign in') }}</h1>
        <p class="text-muted mt-1 text-sm">{{ t('Use your plant account to continue.') }}</p>

        <form class="mt-6 space-y-4" @submit.prevent="submit">
          <div>
            <label class="field-label" for="email">{{ t('Email') }}</label>
            <input
              id="email"
              v-model="email"
              class="field-input"
              type="email"
              autocomplete="username"
              required
              :placeholder="t('you@example.com')"
            />
          </div>

          <div>
            <label class="field-label" for="password">{{ t('Password') }}</label>
            <div class="relative">
              <input
                id="password"
                v-model="password"
                class="field-input pr-16"
                :type="showPassword ? 'text' : 'password'"
                autocomplete="current-password"
                required
                :placeholder="t('••••••••')"
              />
              <button
                class="hover-surface text-muted absolute right-2 top-1.5 rounded px-2 py-1 text-xs font-medium"
                type="button"
                @click="showPassword = !showPassword"
              >
                {{ showPassword ? t('Hide') : t('Show') }}
              </button>
            </div>
          </div>

          <p v-if="error" class="error-surface rounded-md px-3 py-2 text-sm">{{ error }}</p>

          <button class="btn-primary w-full" type="submit" :disabled="auth.loading">
            {{ auth.loading ? t('Signing in…') : t('Sign in') }}
          </button>
        </form>

        <div class="border-soft mt-8 border-t pt-4">
          <p class="text-muted text-xs font-semibold uppercase tracking-wide">{{ t('Demo accounts (Password123!)') }}</p>
          <ul class="mt-2 space-y-1">
            <li v-for="account in DEMO_ACCOUNTS" :key="account.email">
              <button
                class="hover-surface text-muted flex w-full items-center justify-between rounded px-2 py-1 text-left text-sm"
                type="button"
                @click="useDemoAccount(account.email)"
              >
                <span>{{ t(account.role) }}</span>
                <span class="text-muted font-mono text-xs">{{ account.email }}</span>
              </button>
            </li>
          </ul>
          <p class="text-muted mt-3 text-xs leading-relaxed">
            {{ t('Backend unreachable? Any credentials open a local demo session with dummy data stored in this browser, so every screen (and its CRUD) still works.') }}
          </p>
        </div>
      </div>
    </div>
  </div>
</template>
