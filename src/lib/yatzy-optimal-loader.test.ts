import { afterEach, describe, expect, it, vi } from 'vitest';
import { base64ToBytes, decodeTable } from '../../supabase/functions/_shared/yatzy/optimal';
import { OPTIMAL_TABLE_B64 } from '../../supabase/functions/_shared/yatzy/optimal-table-data';
import { decodeOptimalTableCooperatively, loadOptimalTable } from './yatzy-optimal-loader';

const reference = decodeTable(base64ToBytes(OPTIMAL_TABLE_B64));
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe('optimal table preparation', () => {
  it('yields to pending input while preserving every strategy value', async () => {
    let clock = 0;
    vi.spyOn(performance, 'now').mockImplementation(() => clock += 5);
    let inputHandled = false;
    let prepared = false;
    const input = new Promise<void>(resolve => setTimeout(() => { inputHandled = true; resolve(); }, 0));
    const preparing = decodeOptimalTableCooperatively(OPTIMAL_TABLE_B64).then(table => { prepared = true; return table; });
    await input;
    expect(inputHandled).toBe(true);
    expect(prepared).toBe(false);
    const table = await preparing;
    expect(table.length).toBe(2097152);
    expect(table.every((value, index) => value === reference[index])).toBe(true);
    expect(table[0]).toBeCloseTo(248.44, 1);
  });

  it('uses the transferred worker table and releases the worker', async () => {
    const worker = {
      onmessage: null as ((event: MessageEvent<unknown>) => void) | null,
      onerror: null as ((event: ErrorEvent) => void) | null,
      terminate: vi.fn(),
    };
    const construct = vi.fn(function () { return worker; });
    vi.stubGlobal('Worker', construct);
    const preparing = loadOptimalTable();
    worker.onmessage?.({ data: reference.slice().buffer } as MessageEvent<unknown>);
    const table = await preparing;
    expect(construct).toHaveBeenCalledTimes(1);
    expect(table.every((value, index) => value === reference[index])).toBe(true);
    expect(worker.terminate).toHaveBeenCalledTimes(1);
  });

  it('still loads the identical optimal table if worker creation is unavailable', async () => {
    vi.stubGlobal('Worker', vi.fn(function () { throw new Error('Unavailable'); }));
    const table = await loadOptimalTable();
    expect(table.every((value, index) => value === reference[index])).toBe(true);
  });

  it('recovers from a worker failure once without leaking the worker', async () => {
    const worker = {
      onmessage: null as ((event: MessageEvent<unknown>) => void) | null,
      onerror: null as ((event: ErrorEvent) => void) | null,
      terminate: vi.fn(),
    };
    vi.stubGlobal('Worker', vi.fn(function () { return worker; }));
    const preparing = loadOptimalTable();
    const event = { preventDefault: vi.fn() } as unknown as ErrorEvent;
    worker.onerror?.(event);
    worker.onerror?.(event);
    const table = await preparing;
    expect(table.every((value, index) => value === reference[index])).toBe(true);
    expect(worker.terminate).toHaveBeenCalledTimes(1);
  });
});