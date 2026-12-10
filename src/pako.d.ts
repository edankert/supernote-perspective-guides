// Types for the one pako call this plugin makes; pako 1.x ships none.
declare module 'pako' {
  export function inflate(data: Uint8Array): Uint8Array;
}
