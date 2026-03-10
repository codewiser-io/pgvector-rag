import { describe, it, expect } from 'vitest';
import { Semaphore } from '../../src/core/semaphore.js';

describe('Semaphore', () => {
  it('acquire resolves immediately when under capacity', async () => {
    const sem = new Semaphore(3);
    // All three should resolve immediately without blocking
    await sem.acquire();
    await sem.acquire();
    await sem.acquire();
    // If we get here, none blocked
  });

  it('acquire blocks when at capacity', async () => {
    const sem = new Semaphore(1);
    await sem.acquire();

    let resolved = false;
    const pending = sem.acquire().then(() => {
      resolved = true;
    });

    // Give microtasks a chance to flush
    await Promise.resolve();
    expect(resolved).toBe(false);

    sem.release();
    await pending;
    expect(resolved).toBe(true);
  });

  it('release unblocks a waiting acquire', async () => {
    const sem = new Semaphore(1);
    await sem.acquire();

    const order: string[] = [];

    const waiter = sem.acquire().then(() => {
      order.push('waiter');
    });

    // Waiter should still be pending
    await Promise.resolve();
    expect(order).toEqual([]);

    sem.release();
    await waiter;
    expect(order).toEqual(['waiter']);
  });

  it('handles max=1 as a mutex', async () => {
    const sem = new Semaphore(1);
    const log: string[] = [];

    const task = async (id: string) => {
      await sem.acquire();
      log.push(`${id}-start`);
      // Simulate async work
      await new Promise((r) => setTimeout(r, 10));
      log.push(`${id}-end`);
      sem.release();
    };

    await Promise.all([task('a'), task('b')]);

    // With a mutex, tasks must not interleave: a-start, a-end, b-start, b-end
    // (or b first, then a)
    const aStartIdx = log.indexOf('a-start');
    const aEndIdx = log.indexOf('a-end');
    const bStartIdx = log.indexOf('b-start');
    const bEndIdx = log.indexOf('b-end');

    // Either a fully completes before b starts, or vice versa
    const aFirst = aEndIdx < bStartIdx;
    const bFirst = bEndIdx < aStartIdx;
    expect(aFirst || bFirst).toBe(true);
  });

  it('release when count is 0 does not go negative', () => {
    const sem = new Semaphore(2);
    // Release without acquiring — count should not go below 0
    sem.release();
    sem.release();
    sem.release();

    // We should still be able to acquire up to max
    // If count went negative, this would allow more than max
    // Acquire max times synchronously
    let acquiredCount = 0;
    const promises: Promise<void>[] = [];
    for (let i = 0; i < 5; i++) {
      const p = sem.acquire().then(() => {
        acquiredCount++;
      });
      promises.push(p);
    }

    // After microtask flush, only max (2) should have resolved
    return Promise.resolve().then(() => {
      expect(acquiredCount).toBe(2);
      // Clean up
      sem.release();
      sem.release();
      sem.release();
      return Promise.all(promises);
    });
  });

  it('multiple waiters are served FIFO', async () => {
    const sem = new Semaphore(1);
    await sem.acquire();

    const order: number[] = [];

    const w1 = sem.acquire().then(() => {
      order.push(1);
    });
    const w2 = sem.acquire().then(() => {
      order.push(2);
    });
    const w3 = sem.acquire().then(() => {
      order.push(3);
    });

    // Release one at a time
    sem.release();
    await w1;

    sem.release();
    await w2;

    sem.release();
    await w3;

    expect(order).toEqual([1, 2, 3]);
  });

  it('constructor clamps max to at least 1', async () => {
    const semZero = new Semaphore(0);
    const semNeg = new Semaphore(-5);

    // Both should allow at least one acquire
    await semZero.acquire();
    await semNeg.acquire();

    // But a second acquire should block (max clamped to 1)
    let zeroBlocked = false;
    let negBlocked = false;

    const p1 = semZero.acquire().then(() => {
      zeroBlocked = true;
    });
    const p2 = semNeg.acquire().then(() => {
      negBlocked = true;
    });

    await Promise.resolve();
    expect(zeroBlocked).toBe(false);
    expect(negBlocked).toBe(false);

    // Clean up
    semZero.release();
    semNeg.release();
    await Promise.all([p1, p2]);
  });

  it('concurrent workers respect concurrency limit', async () => {
    const maxConcurrency = 3;
    const sem = new Semaphore(maxConcurrency);
    let currentConcurrency = 0;
    let maxObserved = 0;

    const worker = async () => {
      await sem.acquire();
      currentConcurrency++;
      if (currentConcurrency > maxObserved) {
        maxObserved = currentConcurrency;
      }
      // Simulate async work
      await new Promise((r) => setTimeout(r, 5));
      currentConcurrency--;
      sem.release();
    };

    // Launch 10 workers
    await Promise.all(Array.from({ length: 10 }, () => worker()));

    expect(maxObserved).toBeLessThanOrEqual(maxConcurrency);
    expect(maxObserved).toBeGreaterThan(0);
    expect(currentConcurrency).toBe(0);
  });
});
