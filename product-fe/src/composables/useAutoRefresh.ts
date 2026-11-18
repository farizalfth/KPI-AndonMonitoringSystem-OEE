import { onBeforeUnmount, onMounted, ref } from 'vue';

export function useAutoRefresh(load: () => Promise<void>, intervalMs: number) {
  const enabled = ref(true);
  const lastUpdated = ref<Date | null>(null);
  let timer: number | undefined;
  let running = false;

  async function run(): Promise<void> {
    if (running) return;
    running = true;
    try {
      await load();
      lastUpdated.value = new Date();
    } finally {
      running = false;
    }
  }

  function stop(): void {
    if (timer === undefined) return;
    window.clearInterval(timer);
    timer = undefined;
  }

  function start(): void {
    stop();
    timer = window.setInterval(() => {
      if (enabled.value && document.visibilityState === 'visible') void run();
    }, intervalMs);
  }

  function toggle(): void {
    enabled.value = !enabled.value;
    if (enabled.value) start();
    else stop();
  }

  onMounted(start);
  onBeforeUnmount(stop);

  return { enabled, lastUpdated, refresh: run, toggle };
}
