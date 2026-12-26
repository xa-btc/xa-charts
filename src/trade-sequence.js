// JSON numbers can represent only the safe portion of an exchange's uint64.
// Keep that range numeric for existing clients and rows.
export function parseSequence(value) {
  if (Number.isSafeInteger(value) && value >= 0) return value;
  if (typeof value === "string" && /^\d{1,20}$/.test(value)) {
    const sequence = BigInt(value);
    if (sequence <= 0xffffffffffffffffn)
      return sequence <= BigInt(Number.MAX_SAFE_INTEGER) ? Number(sequence) : sequence.toString();
  }
  throw Error("Expected a nonnegative safe integer or unsigned 64-bit decimal string for sequence");
}

// SQLite sorts blobs after integers. Eight big-endian bytes retain the
// ordering of the remaining unsigned range in the existing candle queries.
export function storeSequence(sequence) {
  if (typeof sequence !== "string") return sequence ?? null;
  const bytes = Buffer.alloc(8);
  bytes.writeBigUInt64BE(BigInt(sequence));
  return bytes;
}

export function readSequence(value) {
  return value instanceof Uint8Array ? Buffer.from(value).readBigUInt64BE().toString() : value;
}
