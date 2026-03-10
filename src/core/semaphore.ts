/** Counting semaphore for concurrency control. */
export class Semaphore {
  private count = 0;
  private readonly queue: Array<() => void> = [];

  constructor(private readonly max: number) {
    this.max = Math.max(1, max);
  }

  /** Acquire a permit. Resolves immediately if slots are available, otherwise waits. */
  acquire(): Promise<void> {
    if (this.count < this.max) {
      this.count++;
      return Promise.resolve();
    }
    return new Promise<void>((resolve) =>
      this.queue.push(() => {
        this.count++;
        resolve();
      }),
    );
  }

  /** Release a permit, unblocking one waiter if any. */
  release(): void {
    this.count = Math.max(0, this.count - 1);
    const next = this.queue.shift();
    if (next) next();
  }
}
