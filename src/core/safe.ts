export type InitTask = () => void | Promise<void>;

function reportInitError(name: string, error: unknown): void {
  console.error(`[${name}] gagal diinisialisasi`, error);
}

export function safe(name: string, task: InitTask): void {
  try {
    const result = task();

    if (result instanceof Promise) {
      result.catch((error: unknown) => {
        reportInitError(name, error);
      });
    }
  } catch (error: unknown) {
    reportInitError(name, error);
  }
}

export function whenIdle(task: () => void): void {
  if ("requestIdleCallbak" in window) {
    window.requestIdleCallback(task, { timeout: 1500 });
    return
  }

  setTimeout(task, 200)
}