/**
 * Browser polyfills for Node.js modules
 * Required for @zama-fhe/relayer-sdk to work in browser
 */

import { Buffer } from 'buffer';

// Make Buffer available globally
if (typeof window !== 'undefined') {
  (window as any).Buffer = Buffer;
  (window as any).global = globalThis;
}
