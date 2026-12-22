<script setup lang="ts">
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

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
    error.value = 'Enter both email and password.';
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
        : 'Sign in failed. Check your connection and try again.';
  }
}

function useDemoAccount(demoEmail: string): void {
  email.value = demoEmail;
  password.value = 'Password123!';
}
</script>

<template>
  <div class="lg2">
    <div class="lg2-card">
      <div class="lg2-brand">
        <div class="lg2-mark">A</div>
        <span class="lg2-brand-name">DCS Injection</span>
      </div>
      <div class="lg2-tag">Andon &amp; OEE</div>

      <div class="lg2-head">
        <h1>Sign in</h1>
        <p>Use your plant account to continue.</p>
      </div>

      <form class="lg2-form" @submit.prevent="submit">
        <div class="lg2-field">
          <label class="lg2-label" for="email">Email <span class="lg2-req">*</span></label>
          <div class="lg2-wrap">
            <input
              id="email"
              v-model="email"
              class="lg2-input"
              type="email"
              autocomplete="username"
              required
              placeholder="you@example.com"
            />
          </div>
        </div>

        <div class="lg2-field">
          <label class="lg2-label" for="password">Password <span class="lg2-req">*</span></label>
          <div class="lg2-wrap">
            <input
              id="password"
              v-model="password"
              class="lg2-input"
              :type="showPassword ? 'text' : 'password'"
              autocomplete="current-password"
              required
              placeholder="Enter your password"
            />
            <button class="lg2-eye" type="button" @click="showPassword = !showPassword" :aria-label="showPassword ? 'Hide password' : 'Show password'">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
                <path v-if="!showPassword" stroke-linecap="round" stroke-linejoin="round" d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z" /><circle v-if="!showPassword" cx="12" cy="12" r="2.8" />
                <path v-else stroke-linecap="round" stroke-linejoin="round" d="M3 3l18 18M10.7 6.3A11 11 0 0112 6c6.5 0 10 6 10 6a16 16 0 01-4.1 4.4M9.5 9.6A3 3 0 0014.4 14.5M6.2 6.3C2.8 8.2 2 12 2 12s3.5 6 10 6c1.3 0 2.5-.2 3.6-.6" />
              </svg>
            </button>
          </div>
        </div>

        <p v-if="error" class="lg2-err">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path stroke-linecap="round" d="M12 7v5m0 4h.01" /></svg>
          {{ error }}
        </p>

        <button class="lg2-btn" type="submit" :disabled="auth.loading">
          {{ auth.loading ? 'Signing in…' : 'Sign in' }}
        </button>
      </form>

      <div class="lg2-demo">
        <p class="lg2-demo-title">Demo accounts (Password123!)</p>
        <ul>
          <li v-for="account in DEMO_ACCOUNTS" :key="account.email">
            <button type="button" class="lg2-demo-row" @click="useDemoAccount(account.email)">
              <span>{{ account.role }}</span>
              <span class="lg2-demo-mail">{{ account.email }}</span>
            </button>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<style scoped>
.lg2{
  position:fixed;inset:0;z-index:1000;display:flex;align-items:center;justify-content:flex-start;
  padding:24px 24px 24px 80px;background:#0f2a47;
  background-image: radial-gradient(ellipse 900px 500px at 80% 20%, rgba(22,163,74,.18), transparent 60%), linear-gradient(135deg, #0f2a47 0%, #163a5f 50%, #0f2a47 100%);
  overflow:auto;font-family:'Inter',system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;-webkit-font-smoothing:antialiased;
}
.lg2-card{
  width:480px;max-width:100%;display:flex;flex-direction:column;gap:24px;padding:40px;
  background:#fff;border-radius:20px;box-shadow:0 12px 40px rgba(15,23,42,.18);color:#121212;
}
.lg2-brand{display:flex;align-items:center;gap:10px;}
.lg2-mark{width:40px;height:40px;border-radius:12px;background:#15803D;color:#fff;display:grid;place-items:center;font-weight:800;font-size:18px;}
.lg2-brand-name{font-size:15px;font-weight:800;color:#0F1B2D;letter-spacing:-.2px;}
.lg2-tag{display:inline-flex;align-self:flex-start;padding:4px 10px;border-radius:999px;background:#eef2f6;color:#334155;font-size:12px;font-weight:700;}
.lg2-head h1{margin:0;font-size:32px;line-height:1.15;font-weight:700;color:#121212;}
.lg2-head p{margin:8px 0 0;font-size:16px;color:#475569;}
.lg2-form{display:flex;flex-direction:column;gap:20px;}
.lg2-field{display:flex;flex-direction:column;gap:8px;}
.lg2-label{font-size:14px;font-weight:500;color:#0f172b;}
.lg2-req{color:#e4000e;margin-left:2px;}
.lg2-wrap{position:relative;}
.lg2-input{
  width:100%;min-height:56px;border:1px solid #e2e8f0;border-radius:12px;font:inherit;font-size:16px;
  color:#334155;background:#fff;transition:border-color .15s ease,box-shadow .15s ease;box-sizing:border-box;
  padding:16px 52px 16px 14px;
}
.lg2-input[type="email"]{padding-right:14px;}
.lg2-input::placeholder{color:#94a3b8;}
.lg2-input:focus{outline:none;border-color:#008037;box-shadow:0 0 0 3px rgba(0,128,55,.15);}
.lg2-eye{
  position:absolute;right:6px;top:50%;transform:translateY(-50%);display:grid;place-items:center;
  width:44px;height:44px;border:0;border-radius:10px;background:transparent;color:#64748b;cursor:pointer;
}
.lg2-eye:hover{background:#f1f5f9;color:#0f172a;}
.lg2-err{display:flex;align-items:center;gap:6px;margin:0;font-size:13px;font-weight:500;color:#e4000e;}
.lg2-btn{
  display:flex;align-items:center;justify-content:center;width:100%;margin-top:8px;padding:16px 24px;border:0;
  border-radius:9999px;background:#008037;color:#fff;font:inherit;font-size:16px;font-weight:600;cursor:pointer;
  transition:background .15s ease,opacity .15s ease;
}
.lg2-btn:hover:not(:disabled){background:#006b2e;}
.lg2-btn:disabled{opacity:.55;cursor:not-allowed;}
.lg2-demo{border-top:1px solid #e2e8f0;padding-top:16px;}
.lg2-demo-title{margin:0 0 8px;font-size:11px;font-weight:700;letter-spacing:.5px;text-transform:uppercase;color:#94a3b8;}
.lg2-demo ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:4px;}
.lg2-demo-row{
  display:flex;align-items:center;justify-content:space-between;width:100%;padding:8px 10px;border:0;border-radius:8px;
  background:transparent;font:inherit;font-size:13px;color:#475569;cursor:pointer;text-align:left;
}
.lg2-demo-row:hover{background:#f8fafc;color:#0f172a;}
.lg2-demo-mail{font-size:11px;color:#94a3b8;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;}
@media (max-width: 640px){
  .lg2{padding:20px;justify-content:center;}
  .lg2-card{padding:28px 22px;gap:20px;}
  .lg2-head h1{font-size:28px;}
}
</style>
