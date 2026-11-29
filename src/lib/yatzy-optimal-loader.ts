import { base64ToBytes, upperReach } from '../../supabase/functions/_shared/yatzy/optimal';

const TABLE_LENGTH = 32768 * 64;
const yieldToScreen = () => new Promise<void>(resolve => setTimeout(resolve, 0));

/** Same encoded table, in short batches when workers are unavailable. */
export async function decodeOptimalTableCooperatively(encoded: string): Promise<Float32Array> {
  const clean = encoded.replace(/=+$/, '');
  const bytes = new Uint8Array(Math.floor(clean.length * 3 / 4));
  let lastYield = performance.now();
  for (let start = 0; start < clean.length; start += 16384) {
    bytes.set(base64ToBytes(clean.slice(start, start + 16384)), start * 3 / 4);
    if (performance.now() - lastYield >= 4) {
      await yieldToScreen();
      lastYield = performance.now();
    }
  }
  const table = new Float32Array(TABLE_LENGTH);
  let position = 0, previous = 0;
  for (let mask = 0; mask < 32768; mask++) {
    const reach = upperReach[mask & 63];
    for (let upper = 0; upper < 64; upper++) {
      if (!reach[upper]) continue;
      let value = 0, multiplier = 1, byte: number;
      do {
        byte = bytes[position++];
        value += (byte & 127) * multiplier;
        multiplier *= 128;
      } while (byte & 128);
      previous += value & 1 ? -(value + 1) / 2 : value / 2;
      table[mask * 64 + upper] = previous / 100;
    }
    if ((mask & 63) === 0 && performance.now() - lastYield >= 4) {
      await yieldToScreen();
      lastYield = performance.now();
    }
  }
  return table;
}

async function fallback(): Promise<Float32Array> {
  await yieldToScreen();
  const { OPTIMAL_TABLE_B64 } = await import('../../supabase/functions/_shared/yatzy/optimal-table-data');
  return decodeOptimalTableCooperatively(OPTIMAL_TABLE_B64);
}

export function loadOptimalTable(): Promise<Float32Array> {
  if (typeof Worker === 'undefined') return fallback();
  return new Promise((resolve, reject) => {
    let worker: Worker;
    try {
      worker = new Worker(new URL('./yatzy-optimal.worker.ts', import.meta.url), { type: 'module' });
    } catch {
      fallback().then(resolve, reject);
      return;
    }
    let settled = false;
    const recover = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      worker.terminate();
      fallback().then(resolve, reject);
    };
    const timer = setTimeout(recover, 30000);
    worker.onerror = event => { event.preventDefault(); recover(); };
    worker.onmessage = (event: MessageEvent<unknown>) => {
      if (settled) return;
      if (!(event.data instanceof ArrayBuffer) || event.data.byteLength !== TABLE_LENGTH * 4) {
        recover();
        return;
      }
      settled = true;
      clearTimeout(timer);
      worker.terminate();
      resolve(new Float32Array(event.data));
    };
  });
}