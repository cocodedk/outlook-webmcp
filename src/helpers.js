import { CANCELLED } from './constants.js';

// Input is not checked by the browser against inputSchema, so every tool starts from given().
export const given = (input) => (input && typeof input === 'object' && !Array.isArray(input) ? input : {});
// Cut by character, not by code unit, so half an emoji never appears.
export const clip = (value, max) =>
  Array.from(typeof value === 'string' ? value.trim() : '')
    .slice(0, max)
    .join('');
// Errors are answers: a throw reaches the agent as an opaque UnknownError.
export const refuse = (error, extra = {}) => ({ ok: false, error, ...extra });
// After a waitFor gave null: the answer for a cancelled call, else null so the caller words its own timeout.
export const cancelled = (signal) => (signal?.aborted ? refuse(CANCELLED) : null);
