import { base64ToBytes, decodeTable } from '../../supabase/functions/_shared/yatzy/optimal';
import { OPTIMAL_TABLE_B64 } from '../../supabase/functions/_shared/yatzy/optimal-table-data';

// Only the immutable strategy table crosses the worker boundary, never player data.
const table = decodeTable(base64ToBytes(OPTIMAL_TABLE_B64));
self.postMessage(table.buffer, { transfer: [table.buffer] });