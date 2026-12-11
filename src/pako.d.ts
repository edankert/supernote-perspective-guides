// Types for the pako calls this plugin makes; pako 1.x ships none.
declare module 'pako' {
  export function inflate(data: Uint8Array): Uint8Array;
  export function deflate(data: Uint8Array): Uint8Array;
  /** Streaming inflate: push the data in parts, the last with `true`; then `result` holds the output. */
  export class Inflate {
    constructor();
    push(data: Uint8Array, last: boolean): boolean;
    err: number;
    msg: string;
    result: Uint8Array;
  }
}
