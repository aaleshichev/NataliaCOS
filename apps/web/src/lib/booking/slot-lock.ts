const lockQueues = new Map<string, Promise<void>>();

export async function withSlotLock<T>(slotKey: string, operation: () => Promise<T>): Promise<T> {
  const previous = lockQueues.get(slotKey) ?? Promise.resolve();
  let release: (() => void) | undefined;
  const current = new Promise<void>((resolve) => {
    release = resolve;
  });
  const queued = previous.then(() => current);
  lockQueues.set(slotKey, queued);

  await previous;

  try {
    return await operation();
  } finally {
    release?.();
    if (lockQueues.get(slotKey) === queued) {
      lockQueues.delete(slotKey);
    }
  }
}
